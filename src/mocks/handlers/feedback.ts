import { http, HttpResponse } from 'msw'
import { FeedbackInput, type FeedbackReceipt } from '../../api/feedback/schema'
import { applyScenario } from '../applyScenario'
import { REVIEWER } from '../../lib/reviewer'

/**
 * POST /api/feedback: stores workspace feedback in memory and answers with a receipt.
 * One reviewer, one tab (ADR 002): the mock knows who is signed in and stamps the
 * author and ISO timestamp on every record (Miriam's rule for user actions).
 */

export type FeedbackRecord = FeedbackInput & FeedbackReceipt

let received: FeedbackRecord[] = []
let sequence = 0

export function resetFeedback(): void {
  received = []
  sequence = 0
}

/** What the mock has stored so far; tests assert on it instead of on internals. */
export function receivedFeedback(): readonly FeedbackRecord[] {
  return received
}

export const feedbackHandlers = [
  http.post('/api/feedback', async ({ request }) => {
    const override = await applyScenario('POST /api/feedback')
    if (override) return override

    const parsed = FeedbackInput.safeParse(await request.json())
    if (!parsed.success) {
      return HttpResponse.json({ error: 'Invalid feedback' }, { status: 400 })
    }

    sequence += 1
    const receipt: FeedbackReceipt = {
      id: `feedback-${sequence}`,
      sent: { by: REVIEWER, at: new Date().toISOString() },
    }
    received.push({ ...parsed.data, ...receipt })
    return HttpResponse.json(receipt, { status: 201 })
  }),
]
