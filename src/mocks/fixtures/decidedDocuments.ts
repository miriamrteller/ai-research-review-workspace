// src/mocks/fixtures/decidedDocuments.ts
// The same review after a decision, for the read-only views. Derived from the review fixture
// so nothing is restated; the mock serves them for `?doc=approved` and `?doc=revision-needed`.
import { ReviewDocument } from '../../api/reviewDocument'
import { reviewDocumentFixture } from './reviewDocument'

const { status: _review, ...base } = reviewDocumentFixture

export const approvedDocumentFixture = ReviewDocument.parse({
  ...base,
  status: 'approved',
  approval: {
    by: 'Reviewer (fictional)',
    at: '2026-10-22T16:40:00.000Z',
    note: 'Read each cited passage against the claim wording.',
  },
})

export const revisionNeededDocumentFixture = ReviewDocument.parse({
  ...base,
  status: 'revision-needed',
  revision: {
    by: 'Reviewer (fictional)',
    at: '2026-10-22T16:45:00.000Z',
    reason: 'Claim 3 rests on a checklist that cannot be opened. Replace or remove the source.',
  },
})

export const DOCUMENT_STATES = ['review', 'approved', 'revision-needed'] as const
export type DocumentState = (typeof DOCUMENT_STATES)[number]

export const documentFixtureFor = (state: DocumentState): ReviewDocument =>
  state === 'approved'
    ? approvedDocumentFixture
    : state === 'revision-needed'
      ? revisionNeededDocumentFixture
      : reviewDocumentFixture

/** `?doc=approved` or `?doc=revision-needed` in the page URL picks the starting document. */
export function documentStateFromLocation(search = window.location.search): DocumentState {
  const value = new URLSearchParams(search).get('doc')
  return DOCUMENT_STATES.includes(value as DocumentState) ? (value as DocumentState) : 'review'
}
