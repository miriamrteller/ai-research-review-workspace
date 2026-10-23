# ADR 002: Claim-level editing with immutable versions

Status: Accepted · Date: 2026-10-22

## Context

The reviewer must be able to correct AI claims before approving them. Each claim's sources were checked against its original wording, so after an edit, the link to the source still holds but the support is unconfirmed.

Constraints: a prototype build, one screen, one user in one tab. Server state is in TanStack Query and the API is mocked with MSW.

## Decision

Attach sources to claims, not words. Edit all claims together as one block, keep the edits in the browser and make approve the only write.

- Claim: the text that its sources were checked against, one sentence or a whole paragraph; {id, originalText, text, sources}. Editing changes only text; sources and references are read-only. Lists key on claim.id.
- Shared sources: each claim source is { refId, evidence[] }, with a quote per phrase it backs. A source behind two phrases is one margin card: its reference (title, verification) is stored once.
- edited mark: when text !== originalText, the claim box keeps a neutral outline and the word 'Edited', and the claim shows who edited it and when. There is no 'sources not re-checked' text: the reviewer is qualified to edit and trusted to check the sources (README assumption; changed 2026-10-23, Miriam's instruction).
- One edit block: a single Edit/Save button. Edit opens one form whose fieldset looks like one block, with a borderless, auto-growing textarea per claim, labelled 'Claim n' and described by its card (shortened from 'Claim n of N', Miriam's choice, 2026-10-23). The focused claim gets a 10% focus tint plus a 2px primary line, with an outline in forced-colours mode. 'Discard changes' or Escape resets. No adding, deleting, splitting, merging or reordering.
- Save stays on the page: the draft is in useState in the review screen. 'Changes not approved yet' shows beside Approve and the page warns before leaving. No undo/redo, no versions for this prototype.
- Approve is the only write of the claims: POST /documents/:id/approve with { claims } sets the review state to approved with who and when. It is disabled while the form is open or the request is pending, asks for confirmation and leaves the document read-only. The confirmation lists what approving does as plain points, offers an optional note, and has one checkbox at the end that confirms them all (2026-10-23, Miriam's instruction, replacing one checkbox per point). The note is sent as { claims, note } and stored on the approval with who and when, then shown in the status line.
- Revise (added 2026-10-22, Miriam's instruction): the reviewer can send the document back instead. POST /documents/:id/revise with { reason } sets the review state to revision-needed with who, when and the reason, and leaves the document read-only. The button opens a dialog that asks for the reason.
- Every user action records an author and an ISO timestamp ({ by, at }), stored in the document and shown in the status line.
- Highlighting: hovering or focusing a card highlights its whole claim.

## Alternatives considered

- Saved versions with Restore. Rejected because it requires more than an approval needs: a history list, restore and conflict rules.
- Rich-text editor (Tiptap) with citation marks. Rejected because it's too much for a prototype; the claims are already separate units.
- One plain textarea for all claims. Rejected because there would be no claim boundaries, so sources cannot be matched to text.
- undo/redo: discard and the browser's own undo cover 2 or 3 claims.
- Zustand or other global store: Rejected because this prototype is a single page, one screen owns the draft.

## Consequences

- What becomes easier or safer: sources cannot drift from their claims, there is no anchoring code and there is one server write to test.
- What the codebase now guarantees: nothing reaches the server before approve; every edited claim stays marked Edited. Approving needs one confirmation, and the dialog names how many claims were edited.
- What becomes harder, or what the prototype mocks that a real system would need: unapproved edits are lost on reload (the page warns); with two tabs, last approval wins, no versions, undo, reopening or word-level highlights; the mock document resets on reload. Next step: save a draft with PUT /documents/:id/draft (overwrite, no history).
- What a reviewer should watch for: claim.id as the list key, the edited mark comparing against originalText and Approve staying disabled while the form is open or a request is pending.
