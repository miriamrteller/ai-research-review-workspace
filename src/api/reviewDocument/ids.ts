// ids.ts
import { z } from 'zod'

export const text = z.string().min(1)

export const ClaimId = text.brand<'ClaimId'>()
export const ReferenceId = text.brand<'ReferenceId'>()
export const DocumentId = text.brand<'DocumentId'>()

export type ClaimId = z.infer<typeof ClaimId>
export type ReferenceId = z.infer<typeof ReferenceId>
export type DocumentId = z.infer<typeof DocumentId>
