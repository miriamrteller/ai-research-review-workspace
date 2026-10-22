// signals.ts
import { z } from 'zod'
import { text } from './ids'

/** Does the source exist and is it current? */
export const ReferenceCheck = z.strictObject({
  name: z.literal('reference-check'),
  value: z.enum(['verified', 'unresolved', 'retracted']),
})

/** Does the source say what the claim says? */
export const ClaimSupport = z.strictObject({
  name: z.literal('claim-support'),
  value: z.enum(['supported', 'partial', 'unsupported']),
})

/** Does the source agree or disagree? */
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
  'internal-review',
  'checklist',
])

/** What kind of source, when and where it was published. */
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

export type ReferenceCheck = z.infer<typeof ReferenceCheck>
export type ClaimSupport = z.infer<typeof ClaimSupport>
export type Stance = z.infer<typeof Stance>
export type StudyDesign = z.infer<typeof StudyDesign>
export type DatedSourceType = z.infer<typeof DatedSourceType>
export type Grade = z.infer<typeof Grade>
export type Signal = z.infer<typeof Signal>
