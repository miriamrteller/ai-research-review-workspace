// document.ts
import { z } from 'zod'
import { ClaimId, DocumentId, text } from './ids'
import { Claim } from './claim'
import { Reference } from './reference'

export const DocumentStatus = z.enum(['review', 'approved'])

const documentBase = {
  id: DocumentId,
  question: text, // the prompt the AI answered
  caveat: text, // uncertainty note shown under the answer
  claims: z.array(Claim).min(1),
  references: z.array(Reference),
}

export const ReviewDocument = z
  .discriminatedUnion('status', [
    z.strictObject({ ...documentBase, status: z.literal('review') }),
    z.strictObject({
      ...documentBase,
      status: z.literal('approved'),
      approvedBy: text,
      approvedAt: z.iso.datetime(),
    }),
  ])
  .superRefine((doc, ctx) => {
    const dupes = (ids: string[]) => ids.filter((id, i) => ids.indexOf(id) !== i)
    const refIds = new Set<string>(doc.references.map((r) => r.id))

    for (const id of dupes(doc.claims.map((c) => c.id)))
      ctx.addIssue({ code: 'custom', message: `Duplicate claim id ${id}`, path: ['claims'] })
    for (const id of dupes(doc.references.map((r) => r.id)))
      ctx.addIssue({
        code: 'custom',
        message: `Duplicate reference id ${id}`,
        path: ['references'],
      })

    doc.claims.forEach((claim, ci) => {
      for (const id of dupes(claim.sources.map((s) => s.referenceId)))
        ctx.addIssue({
          code: 'custom',
          message: `Claim cites ${id} twice`,
          path: ['claims', ci, 'sources'],
        })
      claim.sources.forEach((s, si) => {
        if (!refIds.has(s.referenceId))
          ctx.addIssue({
            code: 'custom',
            message: `Unknown reference ${s.referenceId}`,
            path: ['claims', ci, 'sources', si, 'referenceId'],
          })
      })
    })
  })

/** Approve request: only the edited wording is sent. */
export const ApproveInput = z.strictObject({
  claims: z.array(z.strictObject({ id: ClaimId, text })).min(1),
})

export type DocumentStatus = z.infer<typeof DocumentStatus>
export type ReviewDocument = z.infer<typeof ReviewDocument>
export type ApproveInput = z.infer<typeof ApproveInput>
