// src/mocks/handlers/reviewDocument.ts
import { http, HttpResponse } from 'msw'
import { applyScenario } from '../applyScenario'
import { ApproveInput, ReviseInput, type ReviewDocument } from '../../api/reviewDocument'
import { documentFixtureFor, type DocumentState } from '../fixtures/decidedDocuments'
import { reviewDocumentFixture } from '../fixtures/reviewDocument'
import { REVIEWER } from '../../lib/reviewer'

let current: ReviewDocument = structuredClone(reviewDocumentFixture)

/** Start from a decided document (the read-only views); `enableMocking` reads `?doc=`. */
export const setReviewDocumentState = (state: DocumentState) => {
  current = structuredClone(documentFixtureFor(state))
}

/** One reviewer, one tab (ADR 002): the mock knows who is signed in. */
const actionNow = () => ({ by: REVIEWER, at: new Date().toISOString() })

/** Call in test setup so each test starts from the fixture. */
export const resetReviewDocument = () => {
  current = structuredClone(reviewDocumentFixture)
}

export const reviewDocumentHandlers = [
  http.get('/api/review-document', async () => {
    const scenario = await applyScenario('GET /api/review-document')
    if (scenario) return scenario
    return HttpResponse.json(current)
  }),

  http.post('/api/review-document/approve', async ({ request }) => {
    const scenario = await applyScenario('POST /api/review-document/approve')
    if (scenario) return scenario

    const parsed = ApproveInput.safeParse(await request.json())
    if (!parsed.success) return HttpResponse.json({ error: 'Invalid request' }, { status: 400 })
    if (current.status !== 'review')
      return HttpResponse.json({ error: 'Already decided' }, { status: 409 })

    const { note } = parsed.data
    const approval = note ? { ...actionNow(), note } : actionNow()
    const sent = new Map(parsed.data.claims.map((c) => [c.id, c]))
    current = {
      ...current,
      status: 'approved',
      approval,
      claims: current.claims.map((claim) => {
        const text = sent.get(claim.id)?.text ?? claim.text
        if (text === claim.originalText) return { ...claim, text }
        // An edited claim records who changed it and when they saved the edit on the page.
        const at = sent.get(claim.id)?.editedAt ?? approval.at
        return { ...claim, text, edit: { by: REVIEWER, at } }
      }),
    }
    return HttpResponse.json(current)
  }),

  http.post('/api/review-document/revise', async ({ request }) => {
    const scenario = await applyScenario('POST /api/review-document/revise')
    if (scenario) return scenario

    const parsed = ReviseInput.safeParse(await request.json())
    if (!parsed.success) return HttpResponse.json({ error: 'Invalid request' }, { status: 400 })
    if (current.status !== 'review')
      return HttpResponse.json({ error: 'Already decided' }, { status: 409 })

    current = {
      ...current,
      status: 'revision-needed',
      revision: { ...actionNow(), reason: parsed.data.reason },
    }
    return HttpResponse.json(current)
  }),
]
