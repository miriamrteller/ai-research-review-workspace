// ReviewScreen — the container. Calls the document query and the two decision mutations,
// owns the interaction state (what is highlighted, which source is open), holds the edit draft
// (useClaimDraft, ADR 002) and lays out the presentational pieces: question, caveat, claims
// with their sources beside them, badge key, actions.
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  useApproveReviewDocument,
  useReviewDocument,
  useReviseReviewDocument,
  type Claim,
  type Reference,
  type ReferenceId,
} from '../api/reviewDocument'
import { BadgeKey } from '../components/review/BadgeKey'
import { ClaimList, type OpenSource } from '../components/review/ClaimList'
import { DocumentCaveat } from '../components/review/DocumentCaveat'
import { DocumentLoadStatus } from '../components/review/DocumentLoadStatus'
import { QuestionHeading } from '../components/review/QuestionHeading'
import { ReviewActions } from '../components/review/ReviewActions'
import { ReviewSkeleton } from '../components/review/ReviewSkeleton'
import { sourceBarId } from '../components/review/sourceBarId'
import type { ActiveLink } from '../lib/linkedHighlight'
import { useClaimDraft } from './useClaimDraft'

const noClaims: readonly Claim[] = []

export function ReviewScreen() {
  const { data, error, isPending, isError, failureCount, refetch } = useReviewDocument()
  const approve = useApproveReviewDocument()
  const revise = useReviseReviewDocument()
  const [active, setActive] = useState<ActiveLink | null>(null)
  const [openSource, setOpenSource] = useState<OpenSource | null>(null)
  const draft = useClaimDraft(data?.claims ?? noClaims, data?.status === 'review')

  const statusRef = useRef<HTMLOutputElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const decisionRef = useRef<HTMLParagraphElement>(null)
  const focusAfterRetry = useRef(false)

  // After Retry the alert (and its button) is gone: land focus on the status, then on the
  // question once the document is in. Never on <body> (WCAG 2.4.3).
  useEffect(() => {
    if (!focusAfterRetry.current || isError) return
    if (isPending) {
      statusRef.current?.focus()
      return
    }
    focusAfterRetry.current = false
    headingRef.current?.focus()
  }, [isPending, isError])

  // After Approve or Revise the buttons and the dialog are gone: land focus on the status
  // line so the outcome (who, when, why) is read out.
  const status = data?.status
  useEffect(() => {
    if (status && status !== 'review') decisionRef.current?.focus()
  }, [status])

  // Closing a source lands focus back on the bar that opened it, never on <body>.
  const lastOpen = useRef<OpenSource | null>(null)
  useEffect(() => {
    const was = lastOpen.current
    lastOpen.current = openSource
    if (was && !openSource)
      document.getElementById(sourceBarId(was.claimId, was.referenceId))?.focus()
  }, [openSource])

  const referenceById = useMemo(
    () => new Map<ReferenceId, Reference>(data?.references.map((r) => [r.id, r]) ?? []),
    [data],
  )

  // Until the question loads, the page's h1 is the workspace name, for screen readers.
  const pageTitle = (
    <h1 tabIndex={-1} className="sr-only">
      AI Research Review Workspace
    </h1>
  )

  if (isError) {
    return (
      <>
        {pageTitle}
        <DocumentLoadStatus
          state="error"
          error={error}
          onRetry={() => {
            focusAfterRetry.current = true
            void refetch()
          }}
        />
      </>
    )
  }

  if (isPending) {
    return (
      <div className="grid gap-8">
        {pageTitle}
        <DocumentLoadStatus state="pending" failureCount={failureCount} focusRef={statusRef} />
        <ReviewSkeleton />
      </div>
    )
  }

  return (
    <article aria-labelledby="review-question" className="grid gap-6 lg:gap-2">
      <QuestionHeading
        document={data}
        ref={headingRef}
        statusRef={decisionRef}
        action={<BadgeKey />}
      />
      <ClaimList
        claims={draft.shownClaims}
        status={data.status}
        referenceById={referenceById}
        active={active}
        openSource={openSource}
        onActiveChange={setActive}
        // The caveat asks for human review; once approved, that review is done (Miriam).
        header={data.status === 'approved' ? undefined : <DocumentCaveat caveat={data.caveat} />}
        onToggleSource={(claim, referenceId) =>
          setOpenSource((current) =>
            current?.referenceId === referenceId && current.claimId === claim.id
              ? null
              : { referenceId, claimId: claim.id },
          )
        }
        onCloseSource={() => setOpenSource(null)}
        edit={
          data.status === 'review'
            ? {
                state: draft.editState,
                emptyIds: draft.emptyIds,
                refusals: draft.refusals,
                onEdit: draft.edit,
                onSave: draft.save,
                onDiscard: draft.discard,
                onTextChange: draft.changeText,
              }
            : undefined
        }
        actions={
          data.status === 'review' ? (
            <ReviewActions
              pending={approve.isPending ? 'approve' : revise.isPending ? 'revise' : null}
              error={approve.error ?? revise.error}
              finalFocus={decisionRef}
              editState={draft.editState}
              editedCount={draft.editedCount}
              onApprove={(note) =>
                approve.mutate(draft.approveInput(note), { onSuccess: draft.clear })
              }
              onRevise={(reason) => revise.mutate({ reason })}
            />
          ) : null
        }
      />
    </article>
  )
}
