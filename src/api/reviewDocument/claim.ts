// claim.ts
import { z } from 'zod'
import { ClaimId, ReferenceId, text } from './ids'
import { ClaimSupport, Grade, Stance } from './signals'
import { Evidence } from './reference'

/** Support and stance describe originalText; after an edit the UI shows "not re-checked". */
export const ClaimSource = z.strictObject({
  referenceId: ReferenceId,
  evidence: z.array(Evidence).min(1),
  support: ClaimSupport,
  stance: Stance,
})

export const Claim = z.strictObject({
  id: ClaimId,
  originalText: text, // wording the sources were checked against
  text: text, // current wording; approve sends this
  certainty: Grade,
  sources: z.array(ClaimSource),
})

export type ClaimSource = z.infer<typeof ClaimSource>
export type Claim = z.infer<typeof Claim>

export const isEdited = (c: Claim) => c.text !== c.originalText
