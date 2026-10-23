import { describe, expect, it } from 'vitest'
import { reviewDocumentFixture } from '../../mocks/fixtures/reviewDocument'
import { ApproveInput, ReviewDocument, ReviseInput } from './document'
import { Stance } from './signals'

/** The one place a function test belongs: the fixture parses, a bad shape fails where expected. */
describe('ReviewDocument schema', () => {
  const action = { by: 'Prof. I. C. Everything', at: '2026-10-22T18:30:00.000Z' }

  it('parses the fixture in review, approved and revision-needed states', () => {
    expect(ReviewDocument.safeParse(reviewDocumentFixture).success).toBe(true)
    expect(
      ReviewDocument.safeParse({
        ...reviewDocumentFixture,
        status: 'approved',
        approval: action,
      }).success,
    ).toBe(true)
    expect(
      ReviewDocument.safeParse({
        ...reviewDocumentFixture,
        status: 'revision-needed',
        revision: { ...action, reason: 'Claim 2 overstates the retrospective.' },
      }).success,
    ).toBe(true)
  })

  it('rejects an action without its author and timestamp', () => {
    const result = ReviewDocument.safeParse({
      ...reviewDocumentFixture,
      status: 'approved',
      approval: { by: 'Prof. I. C. Everything' },
    })
    expect(result.success).toBe(false)
    if (!result.success) expect(result.error.issues[0]?.path).toEqual(['approval', 'at'])
  })

  it('rejects a revision without a reason', () => {
    const result = ReviewDocument.safeParse({
      ...reviewDocumentFixture,
      status: 'revision-needed',
      revision: action,
    })
    expect(result.success).toBe(false)
    if (!result.success) expect(result.error.issues[0]?.path).toEqual(['revision', 'reason'])
    expect(ReviseInput.safeParse({ reason: '' }).success).toBe(false)
  })

  it('accepts an edited claim with who and when, and refuses an edit time that is not ISO', () => {
    const [first, ...rest] = reviewDocumentFixture.claims
    if (!first) throw new Error('fixture shape changed')
    const edited = { ...first, text: 'Reworded claim.', edit: action }
    expect(
      ReviewDocument.safeParse({ ...reviewDocumentFixture, claims: [edited, ...rest] }).success,
    ).toBe(true)

    const result = ApproveInput.safeParse({
      claims: [{ id: first.id, text: 'Reworded claim.', editedAt: 'yesterday' }],
    })
    expect(result.success).toBe(false)
    if (!result.success) expect(result.error.issues[0]?.path).toEqual(['claims', 0, 'editedAt'])
  })

  it('keeps an optional approval note with who and when, and refuses an empty one', () => {
    expect(
      ReviewDocument.safeParse({
        ...reviewDocumentFixture,
        status: 'approved',
        approval: { ...action, note: 'Checked the Q3 figures.' },
      }).success,
    ).toBe(true)
    const [first] = reviewDocumentFixture.claims
    if (!first) throw new Error('fixture shape changed')
    const claims = [{ id: first.id, text: first.text }]
    expect(ApproveInput.safeParse({ claims, note: 'Checked.' }).success).toBe(true)

    const result = ApproveInput.safeParse({ claims, note: '' })
    expect(result.success).toBe(false)
    if (!result.success) expect(result.error.issues[0]?.path).toEqual(['note'])
  })
})

describe('Stance schema', () => {
  it('accepts agrees, disagrees and neutral', () => {
    for (const value of ['agrees', 'disagrees', 'neutral'])
      expect(Stance.safeParse({ name: 'stance', value }).success).toBe(true)
  })

  it('rejects the old scite word "supporting", so it cannot be confused with claim support', () => {
    const result = Stance.safeParse({ name: 'stance', value: 'supporting' })
    expect(result.success).toBe(false)
    if (!result.success) expect(result.error.issues[0]?.path).toEqual(['value'])
  })
})
