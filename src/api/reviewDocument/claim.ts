// claim.ts
import { z } from 'zod'
import { ClaimId, ReferenceId, text } from './ids'
import { ClaimSupport, Grade, Stance } from './signals'
import { Evidence } from './reference'
import { UserAction } from './userAction'

/** Support and stance describe originalText; the reviewer checks them after an edit (README). */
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
  edit: UserAction.optional(), // who changed the wording and when, recorded on approve
  certainty: Grade,
  sources: z.array(ClaimSource),
})

export type ClaimSource = z.infer<typeof ClaimSource>
export type Claim = z.infer<typeof Claim>

export const isEdited = (c: Claim) => c.text !== c.originalText
