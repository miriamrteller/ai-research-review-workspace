# Architecture

These are high-level diagrams of the workspace. One page, no router. The screen
is a local document draft and a health check. Mermaid renders on GitHub and in most editor
previews.

The four diagrams answer four different questions.

1. [Components and data flow](#1-components-and-data-flow): what calls what.
2. [Request lifecycle](#2-request-lifecycle): what the user sees while the health read is in flight.
3. [Where the mock API runs](#3-where-the-mock-api-runs): one set of handlers, four environments.
4. [Quality gates](#4-quality-gates): what runs before code reaches `main`.

## 1. Components and data flow

```mermaid
flowchart LR
  subgraph UI["UI — one page"]
    direction TB
    App["App shell<br/>header · main"]
    Status["ApiStatus<br/>loading · retrying · ok · error"]
    Theme["ThemeControls + useTheme<br/>data-theme · data-color-scheme"]
    Paper["Paper form<br/>type · summary · tags · confirm<br/>local fields"]
    Native["M3 controls<br/>Button · Chip · TextAreaField"]
    Base["Base UI<br/>Dialog · Menu · Select"]
  end

  subgraph Tokens["Design tokens (CSS only)"]
    direction TB
    M3["material.css<br/>M3 system tokens"]
    Brand["brand.css<br/>colour roles + typefaces"]
    TW["index.css<br/>Tailwind @theme inline"]
  end

  subgraph Data["Server state"]
    direction TB
    Hook["useHealth<br/>queryOptions + healthKeys"]
    QC["QueryClient<br/>staleTime 30 s · no refetch on focus<br/>reads retry · writes never"]
    Retry["retry.ts<br/>3 retries · Retry-After · full jitter"]
  end

  subgraph Net["Network boundary"]
    direction TB
    Req["request&lt;T&gt;()<br/>fetch · 10 s timeout · Zod parse · ApiError"]
    MSW["MSW health handlers<br/>GET /api/health · POST /api/echo<br/>?mock= scenario"]
  end

  App --> Status & Theme & Paper
  Paper --> Native
  Theme --> Base
  Paper --> Base
  Status --> Hook
  Theme -. sets attributes on html .-> Tokens
  M3 --> TW
  Brand --> TW
  TW -. utilities .-> UI
  Hook --> QC --> Retry
  Hook --> Req
  Req -- "dev, Vitest, e2e" --> MSW
```

**What it shows.** The page mounts three things: `ApiStatus`, `ThemeControls`, and the paper form.
The paper is the document draft on screen (type chips, summary, tags, cancel and submit
confirmations). Its fields stay in the controls. Submit is cancelled in the form handler, and
nothing is saved.

The only call from the screen into server state is `useHealth`. `ApiStatus` reads that query.
`request()` is the only function that talks HTTP. Every failure leaves it as an `ApiError` that
already knows whether it is retryable, so `retry.ts` never inspects a raw response.

Theming is CSS only. At startup `main.tsx` sets `data-theme` (`material` or `brand`) and
`data-color-scheme` (`light` by default, or `dark`; `system` leaves it unset) on `<html>` from
`?theme=` and `?scheme=`.
Components do not re-render to change colour. `material.css` holds the M3 system tokens,
`brand.css` overrides colour roles and typefaces, and `index.css` maps those variables onto
Tailwind utilities. Tailwind's own palette, radius, shadow, and breakpoint scales are cleared, so
utilities resolve to M3 tokens.

`Button`, the chips, and `TextAreaField` are native elements with M3 styling. `ConfirmDialog` is a
Base UI dialog. `ThemeControls` is a Base UI menu and select.

**What it leaves out.** `AsyncBoundary` is implemented for a suspense query plus a TanStack reset,
and the page does not mount it. The health query reports `isError` directly. `useEcho` posts to
`/api/echo` and is called from unit tests, to show that a mutation is not retried on its own. The
screen never calls it. React Query Devtools render in development only. There is no app-wide
client store, no router, and no backend in this repo.

## 2. Request lifecycle

```mermaid
stateDiagram-v2
  direction LR
  [*] --> Loading: query mounts
  Loading --> Success: 2xx + valid shape
  Loading --> Retrying: retryable error
  Retrying --> Success: a retry succeeds
  Retrying --> Retrying: retryable error, attempt < 3
  Retrying --> Error: 3 retries used
  Loading --> Error: non-retryable error
  Error --> Retrying: user presses Retry
  Success --> [*]

  note right of Retrying
    Waits Retry-After if the server sends it,
    else random(0, min(8 s, 500 ms x 2^n))
  end note
  note right of Error
    role="alert" with a Retry button.
    Focus moves to the status chip on retry.
  end note
```

**What it shows.** The health read as `ApiStatus` renders it. `main.tsx` awaits `enableMocking()`
before the first render, so this query hits the mock worker when the build asks for one.

Retryable means a network error, a timeout, HTTP 408, 425, 429, or any 5xx. A 404, another 4xx, a
cancelled request, or a body that fails schema validation goes straight to Error. The query stays
fresh for 30 seconds and does not refetch when the window regains focus. The paper form never
enters this machine.

**What it leaves out.** Writes. `QueryClient` sets `retry: false` on mutations. `useEcho` is the
reference write, and the paper's confirm dialogs do not call it.

## 3. Where the mock API runs

```mermaid
flowchart TB
  H["src/mocks/handlers/health.ts<br/>GET /api/health · POST /api/echo"]
  S["scenario.ts<br/>ok · slow · flaky · down · notfound · invalid"]
  S --> H

  H --> Dev["npm run dev<br/>browser worker<br/>scenario from ?mock="]
  H --> Unit["Vitest<br/>msw/node server<br/>setScenario() per test, instant retries"]
  H --> E2E["Playwright<br/>mock build (vite --mode mock)<br/>scenario from ?mock="]
  H -. "not bundled" .-> Prod["npm run build<br/>VITE_API_MOCK unset<br/>no MSW in dist/"]
```

**What it shows.** Mocking happens at the network layer. `VITE_API_MOCK=true` in development and in
the mock build. `enableMocking()` then loads the worker and the handlers. The same handlers answer
the dev server, Vitest, and Playwright, so a scenario at `/?mock=flaky` is the one a test asserts
on. A production build leaves the branch dead, and MSW, the handlers, and the worker stay out of
`dist/`. This repo does not serve `/api` itself.

| Scenario   | Response                                  | Exercises                    |
| ---------- | ----------------------------------------- | ---------------------------- |
| `ok`       | Normal responses                          | Success state                |
| `slow`     | 2 s latency, or `?delay=<ms>`             | Loading state, live region   |
| `flaky`    | Two 503s per endpoint, then recovers      | Retry counter, recovery      |
| `down`     | Always 503 with `Retry-After: 1`          | Error state, Retry button    |
| `notfound` | Always 404                                | Non-retryable error          |
| `invalid`  | 200 with a body that fails the Zod schema | Validation error, no retries |

**What it leaves out.** A deployed API. The health and echo routes exist to exercise the client:
a read that retries, and a write that does not.

## 4. Quality gates

```mermaid
flowchart LR
  subgraph Local["On your machine"]
    direction TB
    Commit["pre-commit<br/>lint-staged: oxlint + Prettier<br/>then tsc"]
    Push["pre-push<br/>Vitest"]
    Commit --> Push
  end

  subgraph CI["GitHub Actions"]
    direction TB
    Changes["changes<br/>docs-only PRs skip unit, build, e2e"]
    Q["quality<br/>oxlint incl. jsx-a11y · Prettier · tsc<br/>always"]
    U["unit<br/>Vitest + jest-axe · token contrast · brand contract"]
    B["build<br/>production build"]
    E["e2e<br/>Playwright on the mock build:<br/>axe per theme × scheme × window class ·<br/>keyboard · screen-reader tree"]
  end

  Main[("main<br/>PR only · quality, unit, build, e2e")]

  Push --> PR["Pull request"]
  PR --> Q
  PR --> Changes
  Changes --> U & B & E
  Q & U & B & E --> Main
```

**What it shows.** Cheap checks run on the machine first. The pre-commit hook formats and lints
staged files, then typechecks the project. The pre-push hook runs Vitest.

On a pull request, `quality` always runs. `changes` looks at the diff: a docs-only pull request
(Markdown, or anything under `docs/`) skips `unit`, `build`, and `e2e`. A skipped job counts as
passing for the branch ruleset, so a docs change can still merge. Pushes to `main`, merge-queue
runs, and any other file run the full suite. The four required checks are `quality`, `unit`,
`build`, and `e2e`. `main` accepts a change through a pull request when all four are green.

Browser tests run against `npm run build:mock`, so they drive loading and error states from
`?mock=`, and theme and scheme from the URL. The axe matrix is every theme (`material`, `brand`)
by light and dark, by the three M3 window classes (360, 768, 1280). Keyboard and screen-reader
specs run on two viewports.

**What it leaves out.** What automation cannot check: real screen-reader speech, 400% zoom, and
content quality. `npm run verify` runs lint, format, typecheck, unit tests, and the production
build, and stops short of the browser matrix.
