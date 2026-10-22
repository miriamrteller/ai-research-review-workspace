// src/mocks/handlers/reviewDocument.ts
import { http, HttpResponse } from 'msw'
import { applyScenario } from '../applyScenario'
import { ApproveInput, type ReviewDocument } from '../../api/reviewDocument'
import { reviewDocumentFixture } from '../fixtures/reviewDocument'

let current: ReviewDocument = structuredClone(reviewDocumentFixture)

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
    if (current.status === 'approved')
      return HttpResponse.json({ error: 'Already approved' }, { status: 409 })

    const edits = new Map(parsed.data.claims.map((c) => [c.id, c.text]))
    current = {
      ...current,
      status: 'approved',
      approvedBy: 'Reviewer (fictional)',
      approvedAt: new Date().toISOString(),
      claims: current.claims.map((c) => ({ ...c, text: edits.get(c.id) ?? c.text })),
    }
    return HttpResponse.json(current)
  }),
]
