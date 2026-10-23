# ADR 001: Sources as margin cards with always-visible trust signals

Status: Proposed · Date: 2026-10-22 · Last revised: 2026-10-23

## Context

The workspace exists so a human reviewer can check, quickly and honestly, that each AI Claim rests on a reliable source. The reviewer must see, for every claim, whether its source is real, whether it says what the claim says, and how strong the evidence is, without hunting for it.

Constraint: trust signals are never behind a click or hover. The design must meet WCAG 2.2 AA for keyboard, touch and screen reader users.

## Decision

Show each claim's sources as cards in a left margin, aligned with the claim, with the review text in the center and a side panel (for expanding sources) on the right.

- margin card: Always shows the trust badges below. Click or press Enter on the card opens that source in the side panel.
- Linked highlight: hover or focus on a card or panel item highlights its claim line, and the other way round. Hover is extra, never the only way to reach anything (and may be cut from this prototype).
- Side panel: an expandable list (accordion), one item per source with title, source link and badges. Expanding an item shows the full document, scrolled to the cited passage, which is highlighted and focused.
- Narrow screens: on trial, see "Trial: claim chips on narrow screens" below.

## Alternatives considered

- Inline chips with a popover. Rejected because trust is hidden until clicked.
- Hover-only preview. Rejected because it fails touch and keyboard users.
- Side-panel only. Rejected because it requires a context switch for every claim.
- Reference list at the end. Rejected because the reviewer loses the claim while checking.
- One blended trust score. Rejected because it hides which check failed.

## Consequences

- Confidence scores are always visible; weak claims stand out right away. One click on a card opens the full source in the side panel already scrolled to the exact passage. This works the same with a mouse, keyboard, touch screen or screen reader.
- Accessibility is ensured. A source can't appear without its trust badges.
- We would need to redesign for narrow screens, possibly using one of the alternatives considered. Also, this prototype uses fake data; it would need verifying with a true workflow and real data to see if it holds up.
- The badges can be misread. We are assuming that the user has been trained on the meaning of these badges. It may be a good idea to add a key to the page on another iteration. Alternatively, hovering over a badge could give the user more information as to what it refers to.

## Trial: claim chips on narrow screens

After the build, the margin cards and the side panel repeated each other. Below the medium-expanded window class (840px), a phone or small tablet, the margin cards are replaced by an inline chip per source under each claim. Laptops and large tablets keep the margin cards. We will compare the two in the real app and add to this record once we see how it holds up.

- Every bar in the Sources panel carries all of its source's badges at every width: its number, the reference check, and per citing claim the certainty, support and stance.
- A chip shows the source's panel number, a short title, and its one weakest signal as icon, colour and word. The bar has the rest, so the chip stays on one line.
- Hover or focus on a chip highlights its panel bar. Click or Enter opens the source at the highlighted passage, and "Back to claim n" returns focus to the chip.

## Changelog

| Date       | Author | Change                                                                            |
| ---------- | ------ | --------------------------------------------------------------------------------- |
| 2026-10-22 | Miriam | First version.                                                                    |
| 2026-10-22 | Miriam | Status corrected from Accepted to Proposed. Narrow-screen claim chip trial added. |
| 2026-10-23 | Miriam | All badges in every panel bar. Chips show number, short title and weakest signal. |
