# AI usage log

One line per commit: the piece, what the assistant produced, what the human changed or rejected.
"Awaiting Miriam's review" means she has not yet confirmed or corrected the entry.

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
