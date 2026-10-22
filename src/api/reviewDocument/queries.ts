// queries.ts
import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ApproveInput, ReviewDocument } from './document'

export const reviewDocumentKeys = {
  all: ['review-document'] as const,
}

export const reviewDocumentQuery = () =>
  queryOptions({
    queryKey: reviewDocumentKeys.all,
    queryFn: async ({ signal }) => {
      const res = await fetch('/api/review-document', { signal })
      if (!res.ok) throw new Error(`Failed to load document (${res.status})`)
      return ReviewDocument.parse(await res.json())
    },
  })

export const useReviewDocument = () => useQuery(reviewDocumentQuery())

export const useApproveReviewDocument = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: ApproveInput) => {
      const res = await fetch('/api/review-document/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ApproveInput.parse(input)),
      })
      if (!res.ok) throw new Error(`Approve failed (${res.status})`)
      return ReviewDocument.parse(await res.json())
    },
    retry: false, // writes are never retried
    onSuccess: (doc) => queryClient.setQueryData(reviewDocumentKeys.all, doc),
  })
}
