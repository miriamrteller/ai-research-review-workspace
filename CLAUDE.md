# Rules for AI coding assistants

Read this before writing code. It applies to Claude Code, Cursor and any other assistant.
Scope and decisions live in `docs/adr/001-ADR-Sources.md`, `docs/adr/002-ADR-Edits.md` and the
README. Do not widen them, and do not re-decide them.

## The two-hour timebox: AI generates, the human decides

This prototype is built in a two-hour window. With that constraint, having the assistant generate
the code is the obvious and intended choice, not a shortcut. The human's time goes where it
counts: deciding scope and design (the ADRs), reviewing every generated change against these
rules, and judging whether the result serves the reviewer. So:

- Generate whole, working slices (schema, handler, component, test), not fragments to hand-finish.
- Say what you generated and what you assumed, so the review and the AI log are quick.
- Respect the cut list. Speed comes from building less, not from skipping tests or checks.

## Non-negotiables

1. **Stay in scope.** One screen, one reviewer, one tab, mock API. Build only what the ADRs and
   README describe. Anything the ADRs cut (versions, undo, adding or reordering claims, narrow-screen
   layout, hover-only features, global store) stays cut. If a task needs something new, stop and ask.
2. **No new dependencies without asking.** Everything needed is installed: Base UI, TanStack Query,
   Zod, Tailwind, lucide-react, MSW, Vitest, Testing Library, Playwright. If you believe a package is
   missing, say which and why, then wait.
3. **`npm run verify` is green before every commit.** Lint, format, typecheck, unit, build. Fix what
   it finds; never skip, weaken or `--no-verify` past a check. Run `npm run test:e2e` before opening a
   PR and after any change to `App`.
4. **Small commits, one change each.** A schema, a component, a test, a style pass: separate
   commits with a plain message saying what changed. Never commit generated junk or unrelated
   formatting.
5. **Log AI usage per commit.** Add one line to `docs/ai-log.md` (create it if missing) naming the
   piece, what the assistant produced, and what the human changed or rejected. The README's "How AI
   was used" section is built from it.
6. **Main is protected.** Work on a branch, open a PR, let CI (quality, unit, build, e2e) decide.

## Where things live (separation of concerns)

```
src/api/reviewDocument/   Zod schemas (ids, signals, reference, claim, document), key factory,
                          queryOptions, hooks. The only place that knows the API shape.
src/api/client.ts         request<T>(path, { parse, method, body, signal }). The only fetch.
src/mocks/fixtures/       Seed data, parsed through the schema so a bad fixture fails at import.
src/mocks/handlers/       MSW handlers. First line of every handler: applyScenario('METHOD /path').
                          Register in handlers/index.ts or the mock does not exist.
src/components/           Presentational. Props in, markup out. No fetching, no query hooks.
src/screens/ (or App)     Container: calls the hooks, owns the draft, passes props down.
src/lib/                  Pure helpers (cn, describeError). No React, no fetch.
e2e/                      Playwright: axe matrix, keyboard, screen-reader tree.
```

- **Resource modules**: copy the shape of `src/api/health.ts`. Schema, key factory,
  `queryOptions`, thin hooks. Data access goes through `request()` from `client.ts` so timeouts,
  `ApiError` and the retry policy apply. No raw `fetch` in a hook.
- **Components are small and dumb.** One responsibility, under about 150 lines, no data fetching.
  A component that needs server data takes it as props from the container. Split when a component
  gains a second reason to change.
- **Containers are thin.** The review screen calls `useReviewDocument()` and
  `useApproveReviewDocument()`, holds the edit draft, and renders presentational components. No
  markup-heavy JSX in a container beyond layout.
- **Mock at the network layer only.** No `if (mock)` branches in app code. A new endpoint is a
  handler plus a fixture, nothing else.
- **No `src/types.ts` hand-written aliases.** Types come from `z.infer` next to their schema.
  Delete a hand-written type as soon as its schema exists.

## State

- **Server state lives in TanStack Query only.** Reads: `useQuery(queryOptions)`. Writes:
  `useMutation`, `retry: false`, then `setQueryData` or `invalidateQueries` by key factory. Never
  copy query data into `useState`.
- **The edit draft is local `useState` in the review screen** (ADR 002). Keyed by `claim.id`,
  compared against `originalText` for the edited flag. Reset on Discard or Escape.
- **No global store, no Context for data.** Zustand, Redux and friends are rejected in ADR 002.
  If prop drilling gets deep, split the component; do not add a store.
- **Loading and error are query states, not document status.** `isPending`, `isError`,
  `failureCount` from TanStack Query drive the three UI states. `status` on the document is the
  review workflow only (`review` | `approved`).
- **Derived values are computed, not stored.** `isEdited(claim)`, counts, "changes not approved
  yet": derive from props and draft during render.

## Types: Zod is the source of truth

- Every API shape is a `z.strictObject` in `src/api/reviewDocument/`. The TypeScript type is
  `z.infer<typeof Schema>`, exported beside it, same name.
- Strings are `text` (`z.string().min(1)`) unless optional. Ids are branded (`ClaimId`,
  `ReferenceId`, `DocumentId`) so one cannot be passed for another.
- Unions are discriminated on a literal `name` or `status`. Add a variant to the schema first;
  the compiler then points at every switch that needs the new case.
- Cross-field rules (unique ids, every `referenceId` exists) are `superRefine` on the document
  schema, not checks in components.
- Parse at the boundary: `request(path, { parse: Schema.parse })` in queries, `Schema.parse` on
  fixtures, `safeParse` on request bodies in handlers. Inside the app, trust the type.
- No `any`, no `as` casts to silence the compiler, no `!` non-null assertions. Narrow with the
  discriminant or a type guard.

## Accessibility (WCAG 2.2 AA, enforced by lint, axe and the e2e tree)

- **Semantic first.** `button`, `a`, `form`, `fieldset`/`legend`, `output`, headings in order,
  one `h1`, one `main`, one `banner`. ARIA only when no element gives the role.
- **Every control has a name.** Icon-only buttons get `aria-label` that says what they do
  ("Open source 2", not "button"). Decorative icons are `aria-hidden="true"`.
- **Trust badges are icon + colour + word** (ADR 001). Never colour alone, never icon alone.
  Badges are always visible, never behind hover or click.
- **Live regions.** Loading is `<output aria-busy>` (polite). Errors are `role="alert"` with a
  named Retry button. Reuse the same element when the state changes so the announcement is one
  region updating, not a new one appearing.
- **Focus is managed, never dropped.** After Retry, Save, Discard, approve, closing a dialog or
  opening a source in the side panel, focus lands on something meaningful (the status, the
  trigger, the cited passage), never on `<body>`. Visible focus ring on every stop.
- **Keyboard parity.** Everything a mouse can do, Tab/Enter/Space/Escape/arrows can do. Hover
  highlight is extra, focus highlight is the requirement.
- **Use Base UI primitives** for dialog, menu, accordion, toggle, field. Do not hand-roll a modal
  or a combobox.
- **Tokens only.** Colours come from `bg-*`/`text-*` M3 token utilities, never raw hex or
  Tailwind palette classes. Contrast is tested per token pair; a new pair needs a test.
- **Forms.** Each textarea has a visible label ("Claim n"), is described by its card, and
  errors are linked with `aria-describedby`. Leaving with unsaved edits warns.

## Testing: test the user flow, not the functions

- **Write tests the way the reviewer uses the screen.** One `it` per journey step from the README:
  sees the question and claims with badges; opens a source and reads the highlighted passage;
  edits a claim and sees it marked edited; discards and the text returns; approves with one
  confirmation and an optional note and the page goes read-only; sees the error and retries.
  Name tests in those words.
- **Query by role and accessible name**, in this order: `getByRole`, `getByLabelText`,
  `getByText`. Never `getByTestId`, class names, or DOM structure. If a test cannot find an
  element by role, the markup is wrong, not the test.
- **Drive with `userEvent`**, not `fireEvent`. Tab, type, press Enter: the way a person does.
- **Do not test implementation details.** No asserting on `useState` values, hook return shapes,
  call counts of internal functions, or component props. No mocking modules you own. The only mock
  is MSW at the network layer: `setScenario('down')`, `setScenario('slow')`, `requestLog` for
  request counts.
- **Render with providers**: `renderWithProviders` from `src/test/render.tsx` (instant retries).
  Call `resetReviewDocument()` in `beforeEach` so each test starts from the fixture.
- **Every screen test covers loading, error and success**, plus one `axe` scan on each state:
  `expect(await axe(container)).toHaveNoViolations()`.
- **Schema tests are allowed and short**: a fixture parses; an invalid shape fails with the
  expected path. That is the one place a "function test" belongs.
- **Browser layer.** Add the new screen's states to `e2e/a11y.spec.ts` (`/?mock=slow&delay=4000`,
  `/?mock=down`). Scope locators for `status`, `alert` and Retry to their landmark
  (`page.getByRole('banner')` or `main`) or Playwright fails in strict mode.
- **Keep the screen-reader suite green.** `e2e/screen-reader.spec.ts` snapshots the page tree as
  a subset match. Adding content is safe. Replacing or renaming the template form, chips, Summary
  textbox, Cancel or Submit buttons breaks it: when you replace the form with the review screen,
  update `expectedTree` and the keyboard spec in the same commit, asserting the new controls'
  names and states. Never delete the spec or loosen it to `toBeVisible`.
- **A failing test is information.** Fix the code or the assertion's expectation, never skip,
  `.only`, or widen a timeout to hide a race.

## Code style

- TypeScript strict, functional components, named exports, no default exports except `App`.
- Props typed inline or as `type XProps`; no `React.FC`.
- Early return for loading and error states; the success branch is last and unguarded.
- Prettier and oxlint decide formatting and lint; do not argue with them, do not add disable
  comments.
- Comments explain why, not what. A short header comment per module saying what it owns is
  enough.
- Plain English in UI copy and messages: say what happened and what to do next.

## Definition of done for a task

- [ ] Scope matches the ADRs and README; nothing extra, nothing cut silently
- [ ] Schema first, then handler and fixture, then container, then presentational components
- [ ] Unit tests by role for each journey step, including loading, error and an axe scan
- [ ] e2e: new states scanned, screen-reader and keyboard specs updated if the page changed
- [ ] `npm run verify` green; `npm run test:e2e` green if `App` or e2e changed
- [ ] Small commit, clear message, one line in `docs/ai-log.md`
