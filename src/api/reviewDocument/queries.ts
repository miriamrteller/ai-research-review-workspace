// queries.ts — key factory, queryOptions and hooks for the review document.
// Data access goes through request() so timeouts, ApiError and the retry policy apply.
import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { request } from '../client'
import { ApproveInput, ReviewDocument, ReviseInput } from './document'

export const reviewDocumentKeys = {
  all: ['review-document'] as const,
}

export const reviewDocumentQuery = () =>
  queryOptions({
    queryKey: reviewDocumentKeys.all,
    queryFn: ({ signal }) =>
      request('/api/review-document', { parse: ReviewDocument.parse, signal }),
  })

export const useReviewDocument = () => useQuery(reviewDocumentQuery())

export const useApproveReviewDocument = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: ApproveInput) =>
      request('/api/review-document/approve', {
        method: 'POST',
        body: ApproveInput.parse(input),
        parse: ReviewDocument.parse,
      }),
    retry: false, // writes are never retried
    onSuccess: (doc) => queryClient.setQueryData(reviewDocumentKeys.all, doc),
  })
}

export const useReviseReviewDocument = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: ReviseInput) =>
      request('/api/review-document/revise', {
        method: 'POST',
        body: ReviseInput.parse(input),
        parse: ReviewDocument.parse,
      }),
    retry: false, // writes are never retried
    onSuccess: (doc) => queryClient.setQueryData(reviewDocumentKeys.all, doc),
  })
}
