# ADR 001: Sources as bars beside each claim with always-visible trust signals

Status: Proposed · Date: 2026-10-22 · Last revised: 2026-10-23

## Context

The workspace exists so a human reviewer can check, quickly and honestly, that each AI Claim rests on a reliable source. The reviewer must see, for every claim, whether its source is real, whether it says what the claim says, and how strong the evidence is, without hunting for it.

Constraint: trust signals are never behind a click or hover. The design must meet WCAG 2.2 AA for keyboard, touch and screen reader users.

## Decision

Show each claim's sources as bars in one Sources panel on the right of the review text, each claim's bars in the same row as the claim. The panel replaces both the left margin cards and the separate side panel, which repeated each other.

- One panel: one border and one tint around all the bars, with no numbering. Inside it, each claim's group starts with its certainty (and the reason when it is not high) and, after an edit, "Edited, sources not re-checked". Each appears once per claim.
- Source bar: the badges on one line (reference check, support, stance, and "Full text unavailable" when it applies), then the title with type and year, then the cited quotes. The button's name is the title; the badges and quotes are its description. Bars are ordered weakest first.
- Linked highlight, both ways: hovering a claim highlights its bars and the phrases they back; hovering or focusing a bar highlights it, its claim and those phrases. Every hover also works on focus. Claims are not Tab stops and there is no Sources chip; the bars are the controls.
- Opening: click, Enter or Space on a bar. Every source stays in view on one line (badges and title) at the top of the panel, and the document fills the rest edge to edge, scrolled to the cited passage, which is highlighted and focused, with "Passage n of N", Next passage, Open original and Close. Escape or Close returns focus to the bar. The claim stays highlighted while its source is open.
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
- The page fits a 1366×657 laptop window with no page scroll, with sources closed or one open; only the document scrolls. To fit, the panel is 40rem wide on laptops and the quotes use the small body size there. The open document is about 200px tall at that size.
- The badges can be misread. A "Badge key" sits at the top of the panel.
- This prototype uses fake data; it would need verifying with a real workflow and real data.

## Changelog

| Date       | Author | Change                                                                                          |
| ---------- | ------ | ----------------------------------------------------------------------------------------------- |
| 2026-10-22 | Miriam | First version.                                                                                  |
| 2026-10-22 | Miriam | Status corrected from Accepted to Proposed. Narrow-screen claim chip trial added.               |
| 2026-10-23 | Miriam | All badges in every panel bar. Chips show number, short title and weakest signal.               |
| 2026-10-23 | Miriam | Cards, chips and side panel replaced by source bars beside each claim, panel on the right.      |
| 2026-10-23 | Miriam | Fits 1366×657 with no page scroll. While a source is open, every bar stays in view on one line. |
