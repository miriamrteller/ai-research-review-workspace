# AI usage log

One line per commit: the piece, what the assistant produced, what the human changed or rejected.
"Awaiting Miriam's review" means she has not yet confirmed or corrected the entry.

- Feedback schema: AI generated `src/api/feedback/schema.ts` (`FeedbackInput`, `FeedbackReceipt`)
  and its schema test from the feedback research doc. Miriam's instruction: every user action
  records an author and an ISO timestamp, so the receipt carries `sent: { by, at }`. The document
  reference is optional so the button works before the review screen lands. Awaiting Miriam's review.
- Feedback mock API: AI generated the `POST /api/feedback` MSW handler (in-memory store, author
  and ISO timestamp stamped on every record) and the `useSendFeedback` mutation (`retry: false`,
  through `request()`). Awaiting Miriam's review.
- Feedback dialog and FAB: AI generated `FeedbackDialog` (Base UI Dialog, RadioGroup, Select,
  existing TextAreaField) and the `WorkspaceFeedback` container, first as a header button. Miriam
  chose the bottom-right FAB, so AI moved it into `<aside aria-label="Feedback">` after `main`
  with the guards from the research doc: extended FAB with a word, surface-tone colours, bottom
  padding and scroll padding, static below 600px, dialog scrim layered above it. Awaiting
  Miriam's review.
- Feedback tests: AI wrote the journey tests (open, send and hear "Feedback sent", empty form,
  error and Try again, cancel), axe scans, e2e tree, keyboard order, a Focus Not Obscured check
  for the FAB, and two new contrast pairs. Awaiting Miriam's review.
