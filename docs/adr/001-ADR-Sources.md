# ADR 001: Sources as bars beside each claim with always-visible trust signals

Status: Proposed · Date: 2026-10-22 · Last revised: 2026-10-23

## Context

The workspace exists so a human reviewer can check, quickly and honestly, that each AI Claim rests on a reliable source. The reviewer must see, for every claim, whether its source is real, whether it says what the claim says, and how strong the evidence is, without hunting for it.

Constraint: trust signals are never behind a click or hover. The design must meet WCAG 2.2 AA for keyboard, touch and screen reader users.

## Decision

Show each claim's sources as bars in one Sources panel on the right of the review text, each claim's bars in the same row as the claim. The panel replaces both the left margin cards and the separate side panel, which repeated each other.

- Cards in a panel: each source is its own card, with its own border and tint, like the margin cards gave, and there is no numbering. Inside each card: the title with type and year, and the claim's certainty chip at the far right of that line; then the reference check, support and stance badges; then, when the certainty is not high, "Why lowered:" and the reason in italic grey, and "Edited, sources not re-checked" after an edit; then the quotes, set off by a rule on their left. A claim with two sources shows its certainty in both cards, so it is never unclear which source it sits with.
- Linked highlight, both ways: hovering a claim highlights its bars and the phrases they back; hovering or focusing a bar highlights it, its claim and those phrases. Every hover also works on focus. Claims are not Tab stops and there is no Sources chip; the bars are the controls.
- Opening: click, Enter or Space on a card. Opening only removes the quotes, so nothing else moves: every other source stays in view as a card without its quotes, and the open card grows to hold the passage controls and the document, which scrolls inside it, scrolled to the cited passage, highlighted and focused. Escape or Close returns focus to the card. The claim stays highlighted while its source is open.
- Narrow screens and high zoom (below 840px): each claim is one bordered region with its sources under it, inside the same border. A source opens in place under its bar.

## Alternatives considered

- Inline chips with a popover. Rejected because trust is hidden until clicked.
- Hover-only preview. Rejected because it fails touch and keyboard users.
- Side-panel only. Rejected because it requires a context switch for every claim.
- Margin cards on the left plus a side panel on the right (the first version). Replaced because the two repeated the same badges, and the panel's open item could run over the bars below it.
- A Sources chip at the end of each claim. Rejected because the bars already give a keyboard path, so the chip would be a duplicate Tab stop.
- Panel on the left. Rejected because the claim is what the reviewer reads first; the evidence follows it in reading and Tab order.
- Reference list at the end. Rejected because the reviewer loses the claim while checking.
- One blended trust score. Rejected because it hides which check failed.

## Consequences

- Confidence is always visible; weak claims stand out right away. One click or Enter on a bar opens the full source in place, already scrolled to the exact passage. This works the same with a mouse, keyboard, touch screen or screen reader.
- Accessibility is ensured. A source can't appear without its trust badges, and each badge and quote appears once.
- With every source closed, the page fits a 1366×657 laptop window with no page scroll. With one open, the document gets the screen's spare height (at least about 34rem for the list), so at 1366×657 the page scrolls about 90px. The panel is 42rem wide on laptops and quotes use the small body size there.
- The badges can be misread. A "Badge key" sits at the top of the panel.
- This prototype uses fake data; it would need verifying with a real workflow and real data.

## Changelog

| Date       | Author | Change                                                                                                                    |
| ---------- | ------ | ------------------------------------------------------------------------------------------------------------------------- |
| 2026-10-22 | Miriam | First version.                                                                                                            |
| 2026-10-22 | Miriam | Status corrected from Accepted to Proposed. Narrow-screen claim chip trial added.                                         |
| 2026-10-23 | Miriam | All badges in every panel bar. Chips show number, short title and weakest signal.                                         |
| 2026-10-23 | Miriam | Cards, chips and side panel replaced by source bars beside each claim, panel on the right.                                |
| 2026-10-23 | Miriam | Fits 1366×657 with no page scroll. While a source is open, every bar stays in view on one line.                           |
| 2026-10-23 | Miriam | A border and tint per card, not around the panel. Title first, then badges, then quotes; opening removes only the quotes. |
| 2026-10-23 | Miriam | Certainty moved inside every source card; outside the cards it was unclear which source it belonged to.                   |
| 2026-10-23 | Miriam | Certainty chip at the right of the title line; "Why lowered:" note and a rule beside the quotes to tell them apart.       |
| 2026-10-23 | Miriam | Citation numbers: after each backed phrase in the claim and before its card's title, so each phrase points at its source. |
