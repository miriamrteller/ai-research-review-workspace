# The brief's questions, answered

The template's [ten generic questions](https://github.com/miriamrteller/Assignment18/blob/main/docs/research/README.md)
are answered here for this brief, followed by the brief-specific questions that remained, each with
where it was researched and the conclusion the project reached. The two questions actually sent to
a research thread, and their findings, are in [research.md](research.md). The rest were settled by
building, reviewing the screenshot and reversing, which is what this list is meant to save next time.

Two standing inputs shorten the list: Miriam supplies a sketch or screenshot of the screen, and
Material 3 guidelines and recommendations hold. Rows marked (sketch) or (M3) are settled by those and
need no research thread. Loading, error and toast states, and icon plus colour plus word for every
status, are the template's and are not asked again.

## The short version: what was researched, found and decided

Eight questions as they stood before research, each ending in the conclusion the project reached.
The first two were the research questions actually sent out; the rest were settled by building,
looking at the screen and reversing.

1. **What does the certainty of a source mean, and is it one signal or several?** Three signals,
   shown apart: reference check (a gate), claim support and GRADE certainty with the reason it was
   lowered. Words with a reason, never a percentage or a blended score. The model's own confidence
   is not shown.
2. **Can a hover show the source, or is hover an accessibility problem?** Hover and focus only
   highlight the pair. Click, Enter or Space opens; every trust signal is visible at rest without
   any interaction.
3. **Where does a source sit: inline chip, margin card or side panel?** One card per source in a
   right-hand panel on its claim's row, weakest first. Margin cards, chips and the separate panel
   were tried and replaced.
4. **How does the reviewer read the full source and find the cited passage?** The document opens
   inside the card, scrolled to the marked passage, one at a time. Focus goes to the passage and
   back to the card on close; the original opens in a new tab from a link outside the button.
5. **How are the signals told apart at a glance?** Icon plus colour plus word per value, one icon
   per GRADE level, blue for the top rung because green, red and grey are review states. Stance
   reads Agrees, Disagrees, Neutral so it is never mistaken for Supported. One badge key, top right.
6. **How do sources stay attached when the reviewer edits a claim?** By claim id, not character
   offsets. Reword only, one textarea per claim labelled "Claim 1", marked Edited with a neutral
   outline. No undo, versions or drafts.
7. **How does the reviewer finish, and how does a decided page look?** Approve with one checkbox
   and an optional note, or Revise with a reason. Both end read-only with who and when on the
   status line; header and paper tinted with clock, tick or lock. Actions in a sticky bar at the
   bottom of the claims paper.
8. **How does it all fit on a laptop?** 1366x657 with no page scroll; only the open document
   scrolls. No top bar, health as a toast, spacing around the page edges only, Feedback bottom
   right.

## The long version

### The ten generic questions, answered for this brief

| #   | Answer                                                                                                                                                                                                                                                                                                                                                                      |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Source, a working frontend, README, at least one ADR, an architecture diagram, unit tests for the core journey, fictional fixtures. Two hours. Judged by the interviewer, who named integrity as the key trait.                                                                                                                                                             |
| 2   | One scientific researcher who knows the field and GRADE, qualified to edit the text and trusted to check the sources. On leaving: approved the AI answer, edited and approved it, or sent it back with a reason.                                                                                                                                                            |
| 3   | Does each claim rest on a real source that says what it says, and how strong is the evidence? Worse: approving a claim on a bad source, so wrong research enters the record on the researcher's name.                                                                                                                                                                       |
| 4   | Sees question, claims and sources with badges; opens a source and reads the highlighted passage; edits a claim; approves with confirmation or sends back with a reason. Both end read-only, who and when on the status line, which takes focus; a revision starts a new workspace.                                                                                          |
| 5   | Document, question, 2 to 3 claims, 1 to 2 sources per claim, references shared by claims. Normal: 3 claims, 3 to 4 cards. Worst: a paragraph claim with 3 sources and an unavailable document.                                                                                                                                                                              |
| 6   | The answer, claims, citations and grades are system-produced and may be wrong. The user judges whether each claim is backed, on the reference check, support, certainty and the quoted passage in context. The model's own confidence is not shown.                                                                                                                         |
| 7   | Reference check (Verified, Unresolved, Retracted; DOI and retraction lookups), claim support (Supported, Partial, Unsupported; passage comparison), certainty (GRADE; study design), stance (Agrees, Disagrees, Neutral), review status (In review, Approved, Revision needed). Confusable: Supported vs Supporting (renamed Agrees), Verified vs Approved (blue vs green). |
| 8   | A laptop at a desk: 1366x657 and 1440x789 usable, below 840px out of scope, no page scroll. In: review screen, sources, Approve and Revise. Out: auth, backend, versions, phone, several reviewers, undo. Assumed: one user, one tab, question not editable, user trained on the signals.                                                                                   |
| 9   | Judging the sources; whether trust is visible at a glance and the passage reachable without leaving the screen; per-source trust beside editable AI text. ADR 001 where sources sit and how trust is shown; ADR 002 how edits keep their sources.                                                                                                                           |
| 10  | How to show per-source certainty for AI research, and whether hover is accessible; how to keep sources attached to editable text. Gaps: phone, several reviewers, what follows a revision (assumptions); vocabulary, card contents, fit (below).                                                                                                                            |

### Brief-specific questions

#### Trust signals

| #   | Question                                                                                                        | Research it in                                     | Conclusion reached                                                                                                           |
| --- | --------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| T1  | What distinct things does "confidence" mean for an AI-cited source, and which has its own source of truth?      | PAIR, HAX, Carbon for AI; scite, Elicit, Consensus | Three: reference check, claim support, evidence certainty, each from a different checker. Shown separately.                  |
| T2  | Which signals are gates and which are grades, and is any self-reported by the system that produced the content? | arXiv 2306.13063; medical calibration studies      | Reference check is a gate. Support and certainty are grades with reasons. Model confidence is self-reported and never shown. |
| T3  | Words, numbers or a blended score?                                                                              | Carbon for AI; scite                               | Words with a reason, never percentages, never one blended score.                                                             |
| T4  | How often and how do AI citations fail?                                                                         | JMIR and DeepTRACE audits, GEO16, Lancet study     | About one in five do not support their sentence and some are invented, so checking must be cheap.                            |
| T5  | What secondary facts about a source does the reviewer need beside the signals?                                  | Evidence-synthesis reporting                       | Type, year, stance, title, the reason a grade was lowered, a link to the original.                                           |
| T6  | Does the fixture show the whole range of every signal, the worst value next to a good one?                      | Fixture review                                     | Yes, after tuning twice: Unsupported sits beside Verified on purpose.                                                        |

#### Vocabulary and the key

| #   | Question                                                                             | Research it in                                  | Conclusion reached                                                                                                          |
| --- | ------------------------------------------------------------------------------------ | ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| V1  | Which published vocabularies do the users already read, for strength and for stance? | GRADE Working Group; FNC-1, SemEval, NLI labels | GRADE for certainty; Agrees, Disagrees, Neutral for stance.                                                                 |
| V2  | Can any two value words be confused with each other?                                 | Fixture and copy review                         | Supported and Supporting were, so stance became Agrees, Disagrees, Neutral.                                                 |
| V3  | (M3, sketch) Is a legend needed, where does it live, and in what order are its rows? | The sketch; M3 dialog                           | One table behind a Badge key button at the top right, rows in on-screen order, with the plain question each signal answers. |

#### Badge form and colour

| #   | Question                                                                                                     | Research it in                        | Conclusion reached                                                                                                      |
| --- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| B1  | (M3) One colour per value or a scale of one hue, and how are four certainty levels told apart at badge size? | GRADE's four symbols; M3 colour roles | One distinct colour per value, one icon per level (signal bars four to one), stronger Low fill. Shades of red rejected. |
| B2  | (sketch) Which colours already carry a meaning on this screen that a signal colour would collide with?       | Template state tokens; the sketch     | Green means approved, red revision needed, grey in review, so the top trust rung is blue.                               |
| B3  | (M3) What is the smallest text size allowed, and how is it enforced?                                         | M3 type scale; WCAG 1.4.4             | 11px floor, enforced by a test.                                                                                         |

#### Placement of sources beside claims

| #   | Question                                                                                                            | Research it in                                          | Conclusion reached                                                                                                                                      |
| --- | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P1  | (sketch) Where does each source sit so it is obviously attached to its claim and nothing else?                      | The sketch; comparable tools (scite, Elicit, Consensus) | One card per source in a right-hand panel, on the same row as its claim. Never a list under all the claims.                                             |
| P2  | What is visible at rest, what on demand, and what is never repeated twice on screen?                                | Progressive disclosure patterns                         | Title, certainty chip, badges, Why lowered and quotes at rest inside every card; full text on demand; only the quotes leave while the document is open. |
| P3  | How are one claim with several sources, and one source shared by claims, stored and laid out?                       | Data-shape reasoning                                    | One card per claim-source pair, weakest first. A shared reference is stored once with a quote per claim.                                                |
| P4  | (sketch) Which side, and how wide, is the sources panel at each target width, and what happens below the narrowest? | The sketch; measurement at 1366 and 1440                | Right-hand panel, 43rem at 1200px and up. Below 840px one bordered region per claim; phone out of scope.                                                |
| P5  | Flowing paragraph or aligned rows for the claims?                                                                   | Screenshot review                                       | Aligned rows. The paragraph was tried and reverted the same evening.                                                                                    |
| P6  | Is numbering needed to link claim and source, or is alignment plus highlight enough?                                | Research citation conventions                           | Alignment plus two-way highlight, no numbers on cards; superscript markers per cited phrase for researchers, not links.                                 |

#### Opening and reading a source

| #   | Question                                                                                         | Research it in       | Conclusion reached                                                                                                     |
| --- | ------------------------------------------------------------------------------------------------ | -------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| O1  | What opens, where, and what exactly triggers it?                                                 | WCAG 1.4.13, 3.2.1   | The document inside the source card, on click, Enter or Space only. Never hover, focus or auto.                        |
| O2  | Does the view land on the cited passage, and how is it marked for sight and for a screen reader? | MDN mark, TPGI       | Scrolled to and focused, marked with tint, with hidden start and end text.                                             |
| O3  | How many can be open at once, and where does the open document scroll?                           | Layout mock-ups      | One. The document scrolls inside its card; the page never scrolls.                                                     |
| O4  | Where does focus go on open, on close and on Escape?                                             | WCAG 2.4.3           | To the passage on open, back to the card on close or Escape.                                                           |
| O5  | Is an external link needed, and where does it sit so it does not pollute the control's name?     | WCAG 2.5.3, 4.1.2    | Yes, in the card but outside its button, opening a new tab.                                                            |
| O6  | What does an unavailable or empty source look like?                                              | Error-state patterns | "Full text unavailable" on the card and an error with the quotes in the panel. A claim with no sources shows an error. |

#### Hover, focus and keyboard

| #   | Question                                                                                         | Research it in     | Conclusion reached                                                                                               |
| --- | ------------------------------------------------------------------------------------------------ | ------------------ | ---------------------------------------------------------------------------------------------------------------- |
| K1  | Which hover effects exist, and does each also happen on focus?                                   | WCAG 2.1.1         | Highlight and the key. Every hover effect also happens on focus.                                                 |
| K2  | Is the linking highlight two-way, and what does it look like?                                    | Highlight patterns | Two-way, tint plus underline, by hover and focus.                                                                |
| K3  | Which elements are Tab stops, which keys activate and close, and where does focus go after each? | WCAG 2.1.1, 2.4.3  | Cards, chips, bars and buttons are stops; claims are not. Enter and Space open, Escape closes and returns focus. |

#### Fit, chrome and theme

| #   | Question                                                                                  | Research it in          | Conclusion reached                                                                                                                                                                        |
| --- | ----------------------------------------------------------------------------------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F1  | (sketch) Where do the primary actions stay visible at every scroll position and viewport? | WCAG 2.4.11; the sketch | Approve and Revise in a sticky bar at the bottom of the claims paper, static when the viewport is short.                                                                                  |
| F2  | (M3) What chrome can go, and where does its job move?                                     | M3 top app bar guidance | Top bar removed; health is a toast, theme comes from the URL.                                                                                                                             |
| F3  | (M3) Which colour scheme is the default?                                                  | M3 dynamic colour       | The OS setting. Demo URLs force light.                                                                                                                                                    |
| F4  | (sketch) What is the height budget for each band above and below the claims?              | Measurement at 1366x657 | Question one line, caveat on the paper's top row, decision bar about 64px riding up under the last claim, spacing around the page edges only, Feedback bottom right, Badge key top right. |

#### Editing claims that carry sources

| #   | Question                                                                | Research it in                          | Conclusion reached                                                                                                                                            |
| --- | ----------------------------------------------------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| E1  | What is the unit a source attaches to, and does it survive a rewording? | ProseMirror, Tiptap, Lexical marks; Yjs | A claim by id. Rewording keeps the sources. Character offsets rejected.                                                                                       |
| E2  | What happens to a signal once its content is edited?                    | Stale-data patterns                     | Marked Edited with a neutral outline. The "sources not re-checked" wording is dropped; the README assumes the user is qualified to edit and trusted to check. |
| E3  | Which edits are allowed: reword, reorder, split, merge, add, delete?    | ADR 002                                 | Reword only.                                                                                                                                                  |
| E4  | Is Save different from Submit, and are drafts, undo or versions needed? | Google Docs and Word conventions        | Save stays on the page. Approve is the only write. No drafts, undo or versions.                                                                               |
| E5  | One input or one per claim, and how does it read as one block?          | Form accessibility                      | One textarea per claim styled as one block, labelled "Claim 1", one Edit/Save button.                                                                         |

#### Decisions and feedback

| #   | Question                                                                                    | Research it in               | Conclusion reached                                                                                            |
| --- | ------------------------------------------------------------------------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------- |
| D1  | How are approval and send-back confirmed?                                                   | Review and approval patterns | Approve with one checkbox at the end and an optional note, Revise with a required reason. Both end read-only. |
| D2  | How do decided states look different from the live one?                                     | Status colour semantics      | Question header and paper tinted per state with icon and word: grey clock, green tick, red lock.              |
| D3  | (sketch) Where does feedback about the tool itself live so it never competes with the task? | The sketch                   | A low-emphasis bottom-right button with a dialog.                                                             |
