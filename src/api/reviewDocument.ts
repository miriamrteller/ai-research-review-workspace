import { z } from 'zod'

const text = z.string().min(1)

export const ClaimId = text.brand<'ClaimId'>()
export const ReferenceId = text.brand<'ReferenceId'>()
export const DocumentId = text.brand<'DocumentId'>()

export const DocumentStatus = z.enum(['review', 'approved'])

export const ReferenceCheck = z.strictObject({
  name: z.literal('reference-check'),
  value: z.enum(['verified', 'unresolved', 'retracted']),
})
export const ClaimSupport = z.strictObject({
  name: z.literal('claim-support'),
  value: z.enum(['supported', 'partial', 'unsupported']),
})
export const Stance = z.strictObject({
  name: z.literal('stance'),
  value: z.enum(['supporting', 'contrasting', 'mentioning']),
})
export const StudyDesign = z.enum([
  'meta-analysis',
  'rct',
  'observational',
  'review',
  'guideline',
  'preprint',
])
export const DatedSourceType = z.strictObject({
  name: z.literal('dated-source'),
  value: StudyDesign,
  publishedOn: z.iso.date(),
  venue: text,
})

/** Certainty of the whole claim (GRADE). A lowered grade carries the reason. */
export const Grade = z.discriminatedUnion('value', [
  z.strictObject({ name: z.literal('grade'), value: z.literal('high') }),
  z.strictObject({
    name: z.literal('grade'),
    value: z.enum(['moderate', 'low', 'very-low']),
    reasonLowered: text,
  }),
])

/** Every trust badge. */
export const Signal = z.discriminatedUnion('name', [
  ReferenceCheck,
  ClaimSupport,
  Stance,
  DatedSourceType,
  Grade,
])

/** Quoted passage from a reference, and optionally the claim words it backs. */
export const Evidence = z.strictObject({ excerpt: text, phrase: text.optional() })

/** verification = does it exist; availability = can the reviewer open it. */
const referenceBase = {
  id: ReferenceId,
  title: text,
  verification: ReferenceCheck,
  datedSource: DatedSourceType,
}
export const Reference = z.discriminatedUnion('availability', [
  z.strictObject({
    ...referenceBase,
    availability: z.literal('available'),
    url: z.url(),
    fullText: text,
  }),
  z.strictObject({ ...referenceBase, availability: z.literal('unavailable') }),
])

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

const documentBase = {
  id: DocumentId,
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

export type ClaimId = z.infer<typeof ClaimId>
export type ReferenceId = z.infer<typeof ReferenceId>
export type DocumentId = z.infer<typeof DocumentId>
export type DocumentStatus = z.infer<typeof DocumentStatus>
export type ReferenceCheck = z.infer<typeof ReferenceCheck>
export type ClaimSupport = z.infer<typeof ClaimSupport>
export type Stance = z.infer<typeof Stance>
export type StudyDesign = z.infer<typeof StudyDesign>
export type DatedSourceType = z.infer<typeof DatedSourceType>
export type Grade = z.infer<typeof Grade>
export type Signal = z.infer<typeof Signal>
export type Evidence = z.infer<typeof Evidence>
export type Reference = z.infer<typeof Reference>
export type ClaimSource = z.infer<typeof ClaimSource>
export type Claim = z.infer<typeof Claim>
export type ReviewDocument = z.infer<typeof ReviewDocument>

export const isEdited = (c: Claim) => c.text !== c.originalText
