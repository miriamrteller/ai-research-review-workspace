// reference.ts
import { z } from 'zod'
import { ReferenceId, text } from './ids'
import { DatedSourceType, ReferenceCheck } from './signals'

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

export type Evidence = z.infer<typeof Evidence>
export type Reference = z.infer<typeof Reference>
