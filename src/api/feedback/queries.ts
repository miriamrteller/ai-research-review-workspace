// src/api/feedback/queries.ts
import { useMutation } from '@tanstack/react-query'
import { request } from '../client'
import { FeedbackInput, FeedbackReceipt } from './schema'

export const feedbackKeys = {
  all: ['feedback'] as const,
}

/**
 * Send feedback on the workspace. A write, so it is never retried automatically,
 * and it touches no other query: giving feedback can never change or reset the review.
 */
export function useSendFeedback() {
  return useMutation({
    mutationKey: feedbackKeys.all,
    mutationFn: (input: FeedbackInput) =>
      request('/api/feedback', {
        method: 'POST',
        body: FeedbackInput.parse(input),
        parse: FeedbackReceipt.parse,
      }),
    retry: false,
  })
}
