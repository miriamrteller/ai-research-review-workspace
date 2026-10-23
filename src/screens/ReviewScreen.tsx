// ReviewScreen — the container. Calls the document query and the two decision mutations,
// owns the interaction state (what is highlighted, which source is open) and lays out the
// presentational pieces: question, caveat, claims with their margin cards, actions, side panel.
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  useApproveReviewDocument,
  useReviewDocument,
  useReviseReviewDocument,
  type Reference,
  type ReferenceId,
} from '../api/reviewDocument'
import { BadgeKey } from '../components/review/BadgeKey'
import { ClaimList } from '../components/review/ClaimList'
import { DocumentCaveat } from '../components/review/DocumentCaveat'
import { DocumentLoadStatus } from '../components/review/DocumentLoadStatus'
import { QuestionHeading } from '../components/review/QuestionHeading'
import { ReviewActions } from '../components/review/ReviewActions'
import { ReviewSkeleton } from '../components/review/ReviewSkeleton'
import { SourcePanel, type OpenSource } from '../components/review/SourcePanel'
import type { ActiveLink } from '../lib/linkedHighlight'

export function ReviewScreen() {
  const { data, error, isPending, isError, failureCount, refetch } = useReviewDocument()
  const approve = useApproveReviewDocument()
  const revise = useReviseReviewDocument()
  const [active, setActive] = useState<ActiveLink | null>(null)
  const [openSource, setOpenSource] = useState<OpenSource | null>(null)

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

  const referenceById = useMemo(
    () => new Map<ReferenceId, Reference>(data?.references.map((r) => [r.id, r]) ?? []),
    [data],
  )

  if (isError) {
    return (
      <DocumentLoadStatus
        state="error"
        error={error}
        onRetry={() => {
          focusAfterRetry.current = true
          void refetch()
        }}
      />
    )
  }

  if (isPending) {
    return (
      <div className="grid gap-8">
        <DocumentLoadStatus state="pending" failureCount={failureCount} focusRef={statusRef} />
        <ReviewSkeleton />
      </div>
    )
  }

  return (
    // From `lg` the screen is exactly as tall as main: the badge key sits above the Sources
    // panel, and the panel takes the rest of the column so its open source fills the height.
    <div className="grid gap-8 lg:h-full lg:grid-cols-[minmax(0,1fr)_340px] lg:grid-rows-[auto_minmax(0,1fr)] lg:items-start lg:gap-x-6 lg:gap-y-2">
      {/* Far right, level with the question: column 2, row 1, above the Sources panel. */}
      <div className="flex justify-end lg:col-start-2 lg:row-start-1">
        <BadgeKey />
      </div>
      <article
        aria-labelledby="review-question"
        className="grid gap-6 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:gap-2"
      >
        <QuestionHeading document={data} ref={headingRef} statusRef={decisionRef} />
        <ClaimList
          claims={data.claims}
          status={data.status}
          referenceById={referenceById}
          active={active}
          openReferenceId={openSource?.referenceId ?? null}
          onActiveChange={setActive}
          footer={<DocumentCaveat caveat={data.caveat} />}
          onOpenSource={(claim, referenceId) =>
            setOpenSource((current) =>
              current?.referenceId === referenceId && current.claimId === claim.id
                ? null
                : { referenceId, claimId: claim.id },
            )
          }
          actions={
            data.status === 'review' ? (
              <ReviewActions
                pending={approve.isPending ? 'approve' : revise.isPending ? 'revise' : null}
                error={approve.error ?? revise.error}
                finalFocus={decisionRef}
                onApprove={() =>
                  approve.mutate({ claims: data.claims.map(({ id, text }) => ({ id, text })) })
                }
                onRevise={(reason) => revise.mutate({ reason })}
              />
            ) : null
          }
        />
      </article>
      <SourcePanel
        references={data.references}
        claims={data.claims}
        active={active}
        openSource={openSource}
        onActiveChange={setActive}
        onOpenSourceChange={setOpenSource}
      />
    </div>
  )
}
