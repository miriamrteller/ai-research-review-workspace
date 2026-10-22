// src/api/feedback/schema.ts
// Feedback on the review workspace itself: a resource of its own that points at the
// review document by id and copies nothing from it (research doc, 2026-10-22).
import { z } from 'zod'
import { DocumentId, DocumentStatus, text } from '../reviewDocument'

export const FeedbackTopic = z.enum(['sources', 'editing', 'approving', 'layout', 'other'])
export const FeedbackEase = z.number().int().min(1).max(5)

/** Which review the feedback was given on, and its status at the time. */
export const FeedbackDocument = z.strictObject({ id: DocumentId, status: DocumentStatus })

export const FeedbackInput = z
  .strictObject({
    /** Absent while no review document is on screen. */
    document: FeedbackDocument.optional(),
    ease: FeedbackEase.optional(),
    topic: FeedbackTopic.optional(),
    comment: text.max(1000).optional(),
  })
  .refine((f) => f.ease !== undefined || f.topic !== undefined || f.comment !== undefined, {
    message: 'Add a rating, a topic or a comment',
  })

/** Every user action records who did it and when (ISO timestamp): Miriam's rule. */
export const FeedbackSent = z.strictObject({ by: text, at: z.iso.datetime() })

/** What the server answers once the feedback is stored. */
export const FeedbackReceipt = z.strictObject({ id: text, sent: FeedbackSent })

export type FeedbackTopic = z.infer<typeof FeedbackTopic>
export type FeedbackEase = z.infer<typeof FeedbackEase>
export type FeedbackDocument = z.infer<typeof FeedbackDocument>
export type FeedbackInput = z.infer<typeof FeedbackInput>
export type FeedbackSent = z.infer<typeof FeedbackSent>
export type FeedbackReceipt = z.infer<typeof FeedbackReceipt>
