# AI usage log

One line per commit: the piece, what the assistant produced, what the human changed or rejected.
"Awaiting Miriam's review" means she has not yet confirmed or corrected the entry.

- Feedback schema: AI generated; author + timestamp on receipt per Miriam's rule. Awaiting review.
- Feedback mock API and hook: AI generated. Awaiting review.
- Feedback dialog: AI built a header button; Miriam moved it to a bottom-right FAB.
- Feedback tests: AI generated journey, axe, e2e and focus-not-obscured tests. Awaiting review.
- API wiring: AI switched `queries.ts` from raw `fetch` to `request()` from `client.ts`, registered
  `reviewDocumentHandlers` in `handlers/index.ts`, and deleted the hand-written `src/types.ts` now
  that the Zod schemas exist. AI-generated, awaiting Miriam's review.
- Review building blocks: AI generated the pure helpers (`linkedHighlight`, `sourceOrder`,
  `markExcerpts`) and the first presentational components (`TrustBadge`, `SourceCard`,
  `ClaimCertainty`, `ClaimText`, `ClaimRow`, `ClaimList`, `QuestionHeading`, `DocumentCaveat`)
  from ADR 001 and the research doc. AI-generated, awaiting Miriam's review.
- Side panel: AI generated `SourcePanel` (Base UI Accordion, one item open at a time),
  `SourcePanelItem` (badges in the header, link outside the button), `SourceCitations` and
  `SourceFullText` (`<mark>` with hidden start/end text, scrolled into view and focused).
  AI-generated, awaiting Miriam's review.
- Review screen: AI generated `DocumentLoadStatus` (polite `<output aria-busy>`, `role="alert"`
  with Retry), the `ReviewScreen` container (query, highlight and open-source state, focus after
  Retry lands on the status then the question) and wired it into `App` in place of the template
  form. AI-generated, awaiting Miriam's review.
- Screen tests: AI wrote `ReviewScreen.test.tsx` by journey step (sees question, caveat and
  claims; badges as words and certainty per claim; opens a card and lands on the passage; expands
  a panel item and finds the link; unresolved source has no link; loading; error and Retry) with
  axe on each state, and updated `App.test.tsx`. AI-generated, awaiting Miriam's review.
- Browser tests: AI updated `e2e/a11y.spec.ts` (card focused, source open, review loading and
  error states), `e2e/keyboard.spec.ts` (new tab order: cards then panel; Enter on a card
  focuses the passage) and `e2e/screen-reader.spec.ts` (new page tree, card and panel states,
  review status and alert, passage marked start to end). AI-generated, awaiting Miriam's review.
- Shared passage fix: a screenshot showed a sentence quoted by two claims listed as "not
  found" because the second match overlapped the first. AI changed `markExcerpts` so one mark
  carries both excerpts and added the assertion to the screen test. AI-generated, awaiting
  Miriam's review.
- Design pass (Miriam's instruction, 2026-10-22, after seeing the first screenshots): distinct
  colour per signal value (red lowest, amber middle, blue top; purple for contrasting), the
  claims on a paper that excludes the margin, much larger claim text with no dividing lines,
  outlined cards, the Sources panel sticky and vertically centred, the question in quotation
  marks on its own surface. AI implemented it as `--md-ext-color-*` tokens (M3 custom colours,
  contrast-tested) and Tailwind utilities, and chose blue over green for the top rung so
  "verified" does not read as "approved". Miriam specified the change; the token values and the
  blue-not-green call await her review.
- Margin box and max width (Miriam's instruction, 2026-10-22): one outlined box per claim in the
  margin holding the certainty badge, its reason and the claim's source cards; the main column
  capped at 1400px so very wide screens keep the review centred at a readable size. AI
  implemented; Miriam specified.
- One card per source (Miriam's instruction, 2026-10-22): the certainty badge and its reason
  moved inside each source card, no inner outlines; a claim with two sources repeats its
  certainty on both cards. AI implemented and updated the tests; Miriam specified.
- README (Miriam's instruction, 2026-10-22): added "an on-screen key for every badge and value"
  to the list of things to add with more time. Miriam specified; AI wrote the line. Built the
  same day (next entry), so the line moved into the Uncertainty section.
- Side panel borders (Miriam's instruction, 2026-10-22): each source in the expandable list
  is its own outlined box, coloured by its reference check like the margin cards, with space
  between them. AI implemented; Miriam specified.
- Text size floor (Miriam's instruction, 2026-10-22): no text below 11px. The smallest size in
  use is 12px; a new test fails if any type-scale size drops below 11px or a component sets
  its own font size. AI wrote the test; Miriam specified the rule.
- Fixture signal variance (Miriam's instruction, 2026-10-22): certainty is now High, Moderate
  and Low; the only lowest value left is Unsupported, on a source that is Verified. Unit,
  keyboard and screen-reader tests updated. AI implemented; Miriam specified.
- Certainty swap (Miriam's instruction, 2026-10-22): claim 3, which has two cards, is now
  Moderate and claim 2 is Low, with reasons rewritten to match. Tests updated. AI implemented;
  Miriam specified.
- Side panel as accordion bars (Miriam's instruction, 2026-10-22): borders removed; each source
  is a bar that, when open, stays as a top bar above a scrollable paper of full text with no
  wrapper padding. Fixture full texts lengthened so the paper scrolls; the "Open original" link
  stays in the bar and opens a new tab. AI implemented; Miriam specified.
- Skeletons and per-item errors (Miriam's instruction, 2026-10-22): a page-shaped skeleton
  (aria-hidden) under the polite loading status; an unavailable source shows "Full text
  unavailable" on its margin card and, in the panel, a clear error with a faded placeholder and
  the quoted passages; a claim with no sources shows a "No sources" error in its margin. AI
  implemented and tested; Miriam specified.
- Decision schema (Miriam's instruction, 2026-10-22): Miriam asked for Approve and Revise as
  popups that leave the document read-only, with every user action recording an author and a
  timestamp, shown in the UI. AI added `UserAction { by, at }`, the `revision-needed` status with
  its reason, `ReviseInput`, the mock `POST /api/review-document/revise` handler, the
  `useReviseReviewDocument` hook, the status line copy and a short schema test, and amended
  ADR 002 with the Revise action. Miriam specified; AI implemented, awaiting her review.
- Read-only views (Miriam's instruction, 2026-10-22): once decided, the claim paper is outlined
  and tinted (green `approved` tokens for Approved, amber `caution` for Revision needed) with a
  tick or lock and the word in its top-right corner; no action buttons. Green is a new extended
  colour reserved for approval, contrast-tested; amber was chosen over red (reads as rejected)
  and grey (reads as disabled). `?doc=approved|revision-needed` serves the decided fixtures.
  AI implemented and tested; Miriam specified.
- Browser test fix (2026-10-22, reported from the badge key work): the source link had moved
  inside the panel heading, so the heading's name included "Open original"; it is back outside
  the heading. The tab-order and reading-order specs now expect "Full text unavailable" on the
  unresolved card. Earlier local runs had reused a stale preview server; runs now use a fresh
  mock build. AI-generated, awaiting Miriam's review.
- Claims as one paragraph (Miriam's instruction, 2026-10-22): from the `lg` breakpoint the
  claims flow inline in one paragraph on a shorter paper, and each claim's cards float into the
  margin, stacking when they run long. The two-way highlight (tint plus underline on the
  sentence) works by hover and focus, checked in a browser. AI implemented; Miriam specified.
- Claim spacing (Miriam's instruction and choice, 2026-10-22): the one-paragraph layout was
  reverted; cards stay aligned with their claim (Miriam chose full cards, aligned), rows are
  tighter, and claim text is one type step bigger (headline medium) so it fills each row. AI
  implemented; Miriam specified.
- Approve and Revise (Miriam's instruction, 2026-10-22): AI generated `ReviewActions` (two
  Base UI dialogs: Approve confirms; Revise asks for a reason and refuses an empty one; the
  request's progress and error stay inside the dialog with the same button as the retry) and
  wired it into `ReviewScreen`, which focuses the status line after a decision so who, when and
  why are read out. Journey tests by role with axe on the dialogs and both read-only states;
  browser suites gain the buttons in the tree and tab order, the dialogs and decided states in
  the axe matrix. Miriam specified; AI implemented, awaiting her review.
- README trade-off (Miriam's instruction, 2026-10-22): added that gating merges on CI slows
  setup and development in a timebox but is worth the wait in real work to keep the code clean.
  Miriam specified; AI wrote the line.
- Badge key (Miriam's instruction, 2026-10-22): a "Badge key" button at the top right of the
  review screen opens a Base UI popover with one small table per signal (reference check,
  claim support, stance, GRADE certainty), each value as its TrustBadge beside a one-line
  meaning. Values are read from the Zod enums; words and meanings live in labels.ts. Click or
  Enter opens it, hover is an extra, Escape closes it and focus returns. Miriam asked for a
  compact table in the top right that enlarges on hover or click; AI chose click as the main
  path with hover as an extra, wrote the meanings, the unit test and the e2e updates.
- Badge key as one table (Miriam's instruction, 2026-10-22): after seeing the screenshots
  Miriam found four side-by-side tables unclear and asked for a real table with striped rows.
  Now one table with Badge and Meaning column headers, a header row per signal with its
  question, and striped value rows. AI implemented and updated the test; Miriam specified.
- Badge key placement and questions (Miriam's instruction, 2026-10-22): the button moved onto
  the question's row, and each signal has one plain question taken from the "Question it
  answers" column of the AI research UX notes (stance, absent there, is adapted from the schema).
  The popup no longer scrolls, which axe flagged as a scroll region without keyboard access.
- Badge key far right (Miriam's instruction, 2026-10-22): the button moved to the far right,
  level with the question, in the Sources column's first row, so the question does not move
  down. A grid cell rather than absolute positioning, so it never overlaps text at zoom or on
  narrow screens; it stays first in the tab order. AI implemented; Miriam specified.
- Laptop fit (Miriam's instruction, 2026-10-22): from the `lg` breakpoint the whole review
  screen fits one laptop viewport (targets 1366×768 and 1440×900 with browser chrome, 657 and
  789px of page height) with no page scroll; only the open source's full text scrolls, filling
  the rest of the Sources column. The theme top bar tucks away to a thin strip and slides back
  on hover at the top edge, on keyboard focus, with a menu open or when it shows an alert
  (Miriam asked for the auto-hide). Question on one line, margin cards with all badges on one
  row (400px column), claim text one step smaller but still the largest, Sources 340px, the AI
  caveat moved to the bottom of the claims paper (Miriam's choice), nothing below 12px. AI
  generated the layout and screenshots; Miriam reviewed them and chose the caveat placement.
- Decision bar on the claims card (Miriam's instruction, 2026-10-22): Approve and Revise are
  the primary actions and must always be visible. AI researched five placements with mockups
  and recommended a sticky bar under the claims; Miriam asked for it on the claims card itself.
  Now the buttons sit on the card's bottom edge, sticky inside it, static on short screens.
- Decision bar keeps focus clear (WCAG 2.4.11): below 1200px the Feedback button rides above
  the bar, and scroll padding and main's bottom padding grow to match. AI implemented.
- Decision bar tests: AI wrote e2e checks that both buttons are in view at the top and middle
  of the claims at 1366x768, 1024x768 and 820x1180, and that the bar covers no focused control.
- Decision bar after laptop fit (Miriam's standing rule to merge main in): the bar now sits
  under the AI caveat on the claims paper, offset to the new 400px margin, a little shorter
  from lg so the page still fits 1366x657 and 1440x789 with no scroll; main's own scroll
  padding keeps focus clear of it. AI resolved the conflicts and measured.
- Edit schema (Miriam's instruction, 2026-10-22): AI moved `UserAction` to its own module, added
  an optional `edit` (who, when) to each claim and `editedAt` to the approve request; the mock
  records the reviewer and the save time on each edited claim. AI-generated, awaiting review.
- Edit flow UI (Miriam's instruction, 2026-10-22): Miriam specified Edit in the claim box's top
  right and three distinct looks: unedited, editing (Approve disabled with an unsaved note) and
  edited (disclaimer that sources are not re-checked, the author's responsibility). AI built
  `ClaimEditBar`, `ClaimField` (auto-grow, "Claim n of N"), `EditedDisclaimer`, the
  `useClaimDraft` draft (Save on the page, Discard/Escape, beforeunload) and the per-claim
  "Edited by … on …" line, and chose the copy and the tertiary tone. Awaiting review.
- Edit flow tests: AI wrote journey tests by role (opens for editing, edits and sees the flag
  and disclaimer, discards by button and Escape, empty claim refused, warned on leaving,
  approves edited claims), contrast pairs for the new tones, and browser tests (tab order,
  tree, keyboard Edit/Escape/Save, editing group, three new axe states). Awaiting review.
- Edit flow docs: AI marked claim editing as built in `docs/architecture.md` and updated the
  known gaps. Awaiting review.
- Edit flow after laptop fit and decision bar (Miriam's standing rule to merge main in): the
  edit note and "Changes not approved yet" sit in the decision bar beside Approve; the Edit
  button floats in the claim box's corner, compact, with the first claim wrapping around it, so
  the page at rest still fits 1366x657 and 1440x789 with no scroll. Editing and edited states
  are taller and scroll inside main. AI resolved the conflicts and measured.
- AI caveat at the top (Miriam's instruction, 2026-10-23): the sticky decision bar covered the
  "AI-generated answer, needs human review" caveat at the foot of the claims, so Miriam asked for
  it at the top of the claim box, in line with Edit. AI made the caveat and the corner (Edit
  controls or the Approved/Revision needed mark) one top row that wraps when narrow, dropped the
  first-claim float spacer, updated the screen-reader tree, added an e2e check that the caveat is
  fully in view at rest, and measured 1366x657 and 1440x789 with no scroll. Awaiting review.
- Stance rename (Miriam's instruction, 2026-10-23): she found "Supported" (claim support) and
  "Supporting" (stance) too similar. AI researched the conventions (FNC-1 agree/disagree, NLI
  neutral; only scite says supporting) and renamed the stance values to agrees, disagrees and
  neutral in the schema, labels, badge, card and fixture, with a schema test and a badge key test.
  Claim support is unchanged.
- Disagree token (Miriam's instruction, 2026-10-23): AI renamed the purple palette role from
  `contrast` (scite's "contrasting", and easy to confuse with contrast ratio) to `disagree` in
  `material.css`, the Tailwind mapping, the badge and the token contrast test. Same colours.
- Badge key order (Miriam's instruction, 2026-10-23): she asked for GRADE first, then the
  margin signals, then the panel one. AI checked it against legend practice (match the order
  marks are read on screen) and reordered the key to Certainty, Reference check, Claim support,
  Stance, the same left-to-right order as the badges on a card, with a test for the order.
- Docs for the stance rename and key order (Miriam's instruction, 2026-10-23): AI updated
  `docs/research.md` and the README's badge key line. Past log lines keep the old words as history.
- ADR 001 trial note (Miriam's instruction, 2026-10-22): status corrected to Proposed with a
  changelog, and a short note on trialling single-line claim chips below 840px. AI drafted;
  Miriam set the status, the changelog and the breakpoint.
- Passage focus fix (2026-10-22, found while testing the chips): opening a source re-focused
  the passage on every re-render, so a highlight change pulled focus back to it. The effect now
  runs only when a source is opened. AI found and fixed it; awaiting Miriam's review.
- Claim chips trial (Miriam's instruction, 2026-10-22): below 840px each claim shows its
  certainty once and a single-line chip per source with its badges; click or Enter opens the
  source at the passage, and "Back to claim n" returns focus. Margin cards stay from 840px,
  which covers laptops and large tablets (Miriam's choice). Opening on focus alone was not built
  (WCAG 3.2.1). Unit, keyboard and screen-reader specs cover both widths. AI implemented;
  Miriam specified.
- Panel bar badges (Miriam's instruction, 2026-10-22): every source bar in the Sources panel
  now carries all its badges, open or closed: the reference check, then per citing claim its
  number, certainty, support and stance. The "Cited by" list inside the open item is gone, as
  the bar replaces it. AI implemented; Miriam specified.
- Numbered chips (Miriam's instruction, 2026-10-22; content from AI research, her pick left open
  so the recommendation was built): each chip shows its source's panel number, a short title
  and the one weakest signal as icon, colour and word; each panel bar shows the same number.
  Focus or hover on a chip highlights its bar. AI researched and implemented; awaiting review.
- Merge of main into the chip branch (2026-10-23): badge key, laptop fit, decision bar and edit
  flow. The margin keeps main's 400px at `lg` and uses 240px from 840px; chips carry the edited
  flag in their name like the cards. AI resolved; awaiting Miriam's review.
- Badge key as one table (Miriam's instruction and mock-up approval, 2026-10-23): she asked for
  the demo script's signal table, with the badges themselves in place of the words and the
  question each signal answers in place of "where to point". AI built one row per signal
  (Signal, Values, Question it answers), showed light and dark screenshots before committing,
  dropped the now unused per-value meanings and their types from `labels.ts`, and updated the
  unit and keyboard tests.
- Health toast, no top bar (Miriam's instruction, 2026-10-23): the top bar is gone. The API
  health is one Base UI toast in the bottom-left corner that updates in place: "Checking API…"
  and "Retrying n/3…" stay until there is an outcome, "API ok" closes after 6 s, "API unavailable"
  stays with Retry until used or dismissed. Miriam asked for the timing; AI checked it against
  M3 snackbar guidance, Base UI Toast and WCAG 2.2.1 and 4.1.3 and added a close button, pause on
  hover, focus and window blur, F6 to reach it, and focus that stays on the toast after Retry.
  AI chose polite announcements for the error too, because Base UI's urgent mode hides Retry from
  screen readers and fails axe. The theme switcher went with the bar (AI's call: `?theme=` and
  `?scheme=` already cover the demo); the page title is now a visually hidden h1. AI generated
  the code, unit and browser tests; awaiting Miriam's review.

- Approve checklist (Miriam's instruction, 2026-10-23): the Approve dialog's notes are now a
  bulleted list of Base UI checkboxes, and Approve is enabled only when every point is ticked;
  ticks reset when the dialog closes. AI implemented `ApproveChecklist` with tests by role, axe
  and a keyboard-only browser check; Miriam specified.
- Send for revision (Miriam's instruction, 2026-10-23): the Revise dialog's button is renamed
  "Send for revision". Miriam reported a "not found" error on it; it did not reproduce on main in
  a fresh dev server, with or without saved edits, so AI added a test for revising after a saved
  edit and suggested restarting the local dev server. Miriam specified; AI implemented.
- Question size (Miriam's choice, 2026-10-23): on desktop the question is now 22px (title large),
  the same as the claim text, instead of 16px; below 1200px both stay 28px. AI recommended the
  size against the type scale; Miriam chose it. AI kept it upright and regular weight, advising
  against italic.

- Source bars beside each claim (Miriam's instruction and approval of the mock-ups, 2026-10-23):
  the margin cards, claim chips and side panel are replaced by one Sources panel on the right
  with each claim's bars in its row. Her decisions: one border and tint, no numbering, no Sources
  chip, hover and focus highlight both ways, open only from a bar, the document fills the panel,
  and below 840px each claim's sources sit under it in one region. Certainty and the edited flag
  appear once per claim. This also fixes the panel overlap bug. AI researched, implemented and
  updated ADR 001, the unit and e2e specs; Miriam decided the design.

- Laptop fit and one-line bars (Miriam's rule and her pick on the decision card, 2026-10-23): the
  review screen fits 1366×657 with no page scroll, sources closed or open. The panel is 40rem
  at `lg`, quotes are body-small there, bars are tighter, and while a source is open every
  source stays in view on one line above the document (SourceNav). AI measured, proposed the
  options and implemented; Miriam chose.
- Quieter edited tone (Miriam's instruction, 2026-10-23): she found the edited claims' mauve tint
  too overt and asked to merge the recommended option. AI compared three options (neutral outline,
  per-claim change bar, grey tint) with contrast checks and recommended the neutral outline: the
  paper keeps its normal fill with an `outline` border, the mark uses `secondary-container`, and
  the disclaimer sits on `surface-container-highest`. AI implemented; Miriam chose to merge.
- Distinct certainty badges (Miriam's instruction, 2026-10-23): she saw Moderate and Low
  certainty as the same colour and icon (all four were shields, and the light Low fill was
  almost the Very low pink). AI gave each level its own icon, signal bars from four to one like
  GRADE's four-symbol scale, and a stronger orange fill for Low in both themes; the token
  contrast tests still pass. Screenshots shown to Miriam before merging.

- Source cards (Miriam's corrections, 2026-10-23): each source has its own border and tint, as
  the margin cards did, instead of one around the panel; the title comes first, then the badges,
  then the quotes, and opening removes only the quotes so nothing else moves; no "Claim n"
  labels. The open card holds the document, which scrolls inside it; the fixture documents are
  longer so the scrolling shows. Small-screen layout is not reworked further (out of the
  two-hour scope). AI implemented; Miriam specified.
- Status colours (Miriam's instruction, 2026-10-23): the question header is tinted per review
  state with a bar on its edge, and the status line starts with the state's icon: grey clock for
  In review, green tick for Approved, red lock for Revision needed. Revision needed moved from
  amber to the M3 error red on the header, the claims paper and the corner mark, so each state
  has one look everywhere (`decision.ts`). Contrast tests added for the header pairs.
  AI implemented, awaiting Miriam's review.
- Page frame on laptops (Miriam's instruction, 2026-10-23): the page felt cluttered, and she
  asked for space around the page edges rather than between parts, with no smaller text and no
  scroll caused by the margins. AI measured 1200 to 1440 wide and 657 to 900 tall, then widened
  the side margin with the window (24px to 64px) and the top with its height, kept a bottom
  margin that holds the Feedback button (it used to sit on the last source card; from lg it is
  40px tall, same 14px text), let the decision bar sit under the last claim so the claims box
  ends level with the sources, and sized the open-source room to the viewport so opening a
  source no longer scrolls the page. AI first moved Feedback to the top right; Miriam corrected
  it: Feedback stays bottom right and the Badge key goes top right, beside the question. Before
  and after screenshots shown to Miriam before the PR.
  CI's keyboard test then found the open document only 147px tall at 1366×768, so the open
  source's room was widened by 2rem (still no scroll at any measured size).
- Edit label (Miriam's choice, 2026-10-23): each claim's edit box is labelled "Claim 1" instead
  of "Claim 1 of 3", matching what screen readers hear in the read view; ADR 002 and CLAUDE.md
  updated. AI laid out the options and implemented; Miriam chose.
- Approve note and one confirm box (Miriam's instruction, 2026-10-23): the Approve dialog lists
  its points as bullets, then an optional note, then one "I confirm all of the above" checkbox
  as the last control before Approve. The note is saved with who and when and quoted in the
  status line. The "sources not re-checked" wording and the disclaimer note are gone; edited claims keep the outline and the
  "Edited" mark, and a README assumption says the reviewer is trusted to check the sources.
  ADR 001, ADR 002 and CLAUDE.md updated. AI implemented; Miriam specified.
- Edited by name (Miriam's instruction, 2026-10-23): a saved edit shows "Edited by Reviewer
  (fictional) on [date, time]" before approval too, instead of "Edited by you". The one fictional
  reviewer name now lives in `src/lib/reviewer.ts`, shared by the screen and the mock server.
  AI implemented; Miriam specified.

- Certainty inside each card (Miriam, 2026-10-23: "why isn't the grade measurement within the
  panel box", "it's ambiguous as to what source it's referring to"): the claim's certainty,
  reason and edited flag now open every source card, and the separate group head is gone.
  Bars are a little tighter at `lg` so 1366×657 still fits. AI implemented; Miriam specified.

- Card layout (Miriam's choices, 2026-10-23): title on top with the certainty chip at its far
  right; the reason labelled "Why lowered:" in italic grey; quotes set off by a left rule, so the
  note and the quote no longer look alike. The note stays visible (trust signals are never
  behind a click). Panel 43rem at `lg` to keep 1366×657. AI proposed and built; Miriam chose.

- Page heading (Miriam, 2026-10-23: "maybe doesn't need its own paper... h1"): the review
  question is the page's one h1, on the page itself with more space below it; badge key at the
  top right beside it, Feedback stays bottom right (Miriam: "feedback bottom right badge key top
  right"). AI built; Miriam chose.

- Citation numbers (Miriam's decision, 2026-10-23): a small number after each backed phrase in a
  claim, and the same number before its source card's title. Visual only; screen readers already
  hear each claim's sources as a named list. AI built; Miriam chose.

- Mock reviewer name (Miriam's idea, 2026-10-23): the signed-in reviewer in the mock and
  fixtures is "Prof. I. C. Everything" instead of "Reviewer (fictional)". AI renamed it in the
  handlers, fixtures and tests.

- AI caveat after approval (Miriam, 2026-10-23: "once it's approved we don't need the ai
  disclaimer anymore"): the "AI-generated answer, needs human review" note is hidden once the
  review is approved, and stays while in review or sent back. AI built it.

- Merge of #26 and #27 into the source cards (2026-10-23): kept #24's h1 and badge key, #26's
  page frame, and #27's removal of "sources not re-checked" (also taken off the source cards).
  The gap under the question went from 20px to 10px, so 1366×657 still has no scroll. AI merged it.

## Out of scope / known gaps

- Narrow screens: claim chips below 840px are a trial (ADR 001). From 840px to 1200px the
  margin cards stay and the panel sits under the claims.
- Hover and focus highlight is in; "Back to claim" is in below 1200px; skip links from the
  research doc are not built.
- Panel items keep document order; the research doc's "sort by risk" is not applied.
- Edit flow: no undo, versions or saved drafts (ADR 002); unapproved edits are lost on reload,
  and the page warns first.
- Brief questions (Miriam's instruction): AI wrote `docs/research-questions.md`, the template's ten
  generic questions answered for this brief plus the brief-specific questions with where each was
  researched and the conclusion reached; Miriam decided it stays in this repo, not the template.
