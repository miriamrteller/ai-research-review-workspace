# AI usage log

One line per commit: the piece, what the assistant produced, what the human changed or rejected.

- API wiring: AI switched `queries.ts` from raw `fetch` to `request()` from `client.ts`, registered
  `reviewDocumentHandlers` in `handlers/index.ts`, and deleted the hand-written `src/types.ts` now
  that the Zod schemas exist. Human: reviewed, no changes.
