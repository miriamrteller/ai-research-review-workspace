# AI Research Review Workspace

A React prototype for the human-in-the-loop workflow that checks AI research claims against reliable sources.

## Short description and target user

AI gives confident answers and cites sources, but those sources can be wrong, and the conclusions drawn from them can be wrong. Unless a person checks, that confidence goes untested. An AI system cannot be trusted to rate its own correctness, so a human has to take responsibility.

This prototype is that check. It is a straightforward workflow for the oversight task: the key information is on the screen, and distractions are kept out of the way. The reviewer can edit the research quote, approve it, or send it back for revision.

The user is a scientific researcher, qualified to understand the text and the sources, and to judge the consequences of approving, editing, or sending a claim back.

## Assumptions

- This prototype has no authentication or authorisation.
- The workspace is used by one person, in one tab.
- Everything shown here is fictitious, and nothing is encrypted.
- Confidence markers are already approved by an earlier workflow. The reviewer has learned what they mean.
- There is no audit trail.
- There is no edit history.
- There is no real backend.
- The question is not editable. Asking for a revision starts a new flow, with new text and new sources: a new workspace.
- Source information is provided in full as plain text, and an external link opens the original.
- The reviewer is qualified to edit the text and is trusted to check the sources after an edit, so the screen shows no "sources not re-checked" warning. An edited claim keeps a neutral outline, the word Edited, and who edited it and when.

## Intended user journey

- The reviewer opens the workspace and sees the original question, the AI research, and the source material, with confidence markers visible.
- They read the claims and the attached sources, and assess their confidence.
- They may edit the text.
- They approve the claim. It is marked approved and becomes read-only.
- Or they send the whole claim back for revision, with a reason. That also makes it read-only.
- A "Feedback" button in the bottom-right corner opens a short dialog for feedback on the review workspace itself. It never blocks or changes the review.

## Accessibility and design choices

This prototype is built ontop of my own template made with [Base UI](https://base-ui.com/), for unstyled accessible components. `src/styles/material.css` supplies the spacing, size, elevation, and other values from the [Material Design 3](https://m3.material.io/) specification, so the components start from that readable baseline.

On top of that is a brand token layer, ready for tailwind. Customisation is typeface and colour. Colours go through an accessibility contrast check, and they are generated with Material's own HCT recommendation. Shape, elevation, type scale, and layout stay on the Material defaults, so a design change does not break those rules, and the brand can change on its own.

Accessibility tests run in the pipeline, so each change is checked before it lands.

## How the design supports human oversight

### AI output

The AI-generated text is clearly displayed, with the sources for each conclusion marked alongside it. This block is the centre of the screen, because it is the focus of the review. The passage is kept short, so attention holds. A note reminds the reviewer that the text is AI-generated and needs a human review.

### Evidence review

Every source the AI used is on the page, so the reviewer can read the precise passage and the background the claim depends on. The full document is in the workspace, with the relevant section highlighted, so the review does not mean changing screens. A link opens the original in another tab when more context, or the document at full size, is needed.

Each claim's sources sit beside it in one Sources panel on the right: a bar per source with its badges, title and quote. Hovering or focusing a claim's bar highlights the claim, and the other way round. Opening a bar fills the panel with the whole document, scrolled to the highlighted passage. On a narrow screen or at high zoom, each claim's sources sit under it.

### Uncertainty

Each source shows its confidence as a badge: an icon, a colour, and a word. From research on what a reviewer needs in order to judge a claim, the scale has four measures of reliability, each with three or four values, and a fifth measure of the source itself with eight possible values. With that information marked on the page, the human-in-the-loop task stays the review. A "Badge key" button beside the question opens a key: one row per signal, in the order the badges read on screen (certainty, reference check, claim support, stance), showing all its badges and the question it answers, so a reviewer never has to remember the scale. Stance reads Agrees, Disagrees or Neutral, so it is never mistaken for claim support (Supported).

### Feedback

A workspace in review looks different from one that has been approved and is now read-only. The edit area shows when edits are unsaved. A "Feedback" button in the bottom-right corner opens a short dialog for anything the reviewer found difficult or missing: a 1 to 5 ease rating, a topic, and a comment. Each submission records who sent it and when. The button stays low emphasis so it does not compete with Approve, and the page keeps enough space below its content that the button never covers a focused control. Below 600px it sits at the end of the page instead.

### Error recovery

The mock API produces a clear error state, and errors are written so the reviewer knows what happened. Saved, versioned edits would help here; they are skipped for this prototype.

## Technical and UX tradeoffs

- No real API, authentication, or authorisation.
- Branding is only a skeleton.
- For this timebox, laptops and tablets come first. Phones get the same claims with the sources under each one, without a separate design pass.
- Accessibility comes first, so extra animation, hover effects, and tooltips are left out.
- No app-wide client state for this single-page version. TanStack Query holds server state; interaction state stays in the component.
- Merges are gated on CI (quality, unit, build, e2e). Each change waits a few minutes for the checks, which costs time in a timebox. In real work that wait is worth it to keep the code clean.

## How to mature this prototype for enterprise

- An audit trail, with saved versions and an author on each one.
- Authentication with silent refresh, and saved progress.
- Authorisation with roles: some read-only, some with limited access, for example revise but not approve.
- Encryption of data sent.
- A custom design theme.
- A visible record of which sources have been opened and which have not.
- Per-claim and per-source feedback flags, and a triage view for the team that reads the feedback.

## Getting started

```bash
npm install          # also installs git hooks via husky
npm run dev          # http://localhost:5173
```

Set a theme and colour scheme with `/?theme=brand&scheme=dark`; the page has no switcher. Themes: `material` (Material 3 baseline), `brand` (generic placeholder). There is no top bar: the API's health shows as a toast in the bottom-left corner (Material 3 snackbar, Base UI Toast). "API ok" closes itself after 6 seconds, paused while the pointer or keyboard focus is on it; "API unavailable" stays with Retry until it is used or dismissed. F6 jumps to it.

In development the app talks to a mock API (MSW). Drive it from the URL with `?mock=<scenario>`:

| Scenario   | Behaviour                                      |
| ---------- | ---------------------------------------------- |
| `ok`       | Succeeds                                       |
| `slow`     | 2 s latency, or set `&delay=<ms>`              |
| `flaky`    | Fails twice, then recovers (watch the retries) |
| `down`     | 503 with `Retry-After`                         |
| `notfound` | 404                                            |
| `invalid`  | Payload fails schema validation                |

## Scripts

| Command                | What it does                                                                |
| ---------------------- | --------------------------------------------------------------------------- |
| `npm run dev`          | Dev server with HMR                                                         |
| `npm run build`        | Type-check all projects, then production build to `dist/`                   |
| `npm run preview`      | Serve the production build                                                  |
| `npm run lint`         | oxlint, with the configured `jsx-a11y` rules as errors                      |
| `npm run typecheck`    | `tsc -b` across the app, unit-test, and e2e projects                        |
| `npm run format`       | Prettier, write                                                             |
| `npm run format:check` | Prettier, check only                                                        |
| `npm run test`         | Vitest: unit tests, token contrast, and the theming contract                |
| `npm run test:watch`   | Vitest in watch mode                                                        |
| `npm run test:e2e`     | Playwright accessibility, keyboard, and screen-reader suites (builds first) |
| `npm run test:a11y`    | Unit tests, then the browser accessibility suites                           |
| `npm run verify`       | Everything CI runs, except the browser matrix                               |

On a machine whose Chromium is older than Playwright's pinned build:

```bash
PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/path/to/chromium npm run test:e2e
```
