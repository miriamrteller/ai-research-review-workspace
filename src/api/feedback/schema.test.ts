import { describe, expect, it } from 'vitest'
import { FeedbackInput, FeedbackReceipt } from './schema'

describe('FeedbackInput', () => {
  it('parses a rating, a topic and a comment against a document', () => {
    const parsed = FeedbackInput.parse({
      document: { id: 'doc-01', status: 'review' },
      ease: 4,
      topic: 'sources',
      comment: 'The badges were clear.',
    })
    expect(parsed.ease).toBe(4)
    expect(parsed.document?.status).toBe('review')
  })

  it('parses a comment alone, with no document on screen', () => {
    expect(FeedbackInput.safeParse({ comment: 'Hard to find the sources.' }).success).toBe(true)
  })

  it('rejects an empty form and says what to add', () => {
    const result = FeedbackInput.safeParse({})
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('Add a rating, a topic or a comment')
    }
  })

  it('rejects a rating outside 1 to 5 at the ease path', () => {
    const result = FeedbackInput.safeParse({ ease: 6 })
    expect(result.success).toBe(false)
    if (!result.success) expect(result.error.issues[0]?.path).toEqual(['ease'])
  })

  it('rejects a comment over 1,000 characters', () => {
    expect(FeedbackInput.safeParse({ comment: 'x'.repeat(1001) }).success).toBe(false)
  })
})

describe('FeedbackReceipt', () => {
  it('requires who sent it and an ISO timestamp', () => {
    expect(
      FeedbackReceipt.safeParse({ id: 'f-1', sent: { by: 'Reviewer', at: '2026-10-22T18:00:00Z' } })
        .success,
    ).toBe(true)
    expect(
      FeedbackReceipt.safeParse({ id: 'f-1', sent: { by: 'Reviewer', at: 'today' } }).success,
    ).toBe(false)
  })
})
