// ReviewScreen — the container. Calls the document query, owns the two pieces of
// interaction state (what is highlighted, which source is open) and lays out the
// presentational pieces: question, caveat, claims with their margin cards, side panel.
import { useEffect, useMemo, useRef, useState } from 'react'
import { useReviewDocument, type Reference, type ReferenceId } from '../api/reviewDocument'
import { BadgeKey } from '../components/review/BadgeKey'
import { ClaimList } from '../components/review/ClaimList'
import { DocumentCaveat } from '../components/review/DocumentCaveat'
import { DocumentLoadStatus } from '../components/review/DocumentLoadStatus'
import { QuestionHeading } from '../components/review/QuestionHeading'
import { ReviewSkeleton } from '../components/review/ReviewSkeleton'
import { SourcePanel, type OpenSource } from '../components/review/SourcePanel'
import type { ActiveLink } from '../lib/linkedHighlight'

export function ReviewScreen() {
  const { data, error, isPending, isError, failureCount, refetch } = useReviewDocument()
  const [active, setActive] = useState<ActiveLink | null>(null)
  const [openSource, setOpenSource] = useState<OpenSource | null>(null)

  const statusRef = useRef<HTMLOutputElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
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
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
      <article aria-labelledby="review-question" className="grid gap-6">
        <div className="flex flex-wrap items-start justify-end gap-4">
          <div className="min-w-0 flex-[1_1_18rem]">
            <QuestionHeading document={data} ref={headingRef} />
          </div>
          <BadgeKey />
        </div>
        <DocumentCaveat caveat={data.caveat} />
        <ClaimList
          claims={data.claims}
          status={data.status}
          referenceById={referenceById}
          active={active}
          openReferenceId={openSource?.referenceId ?? null}
          onActiveChange={setActive}
          onOpenSource={(claim, referenceId) =>
            setOpenSource((current) =>
              current?.referenceId === referenceId && current.claimId === claim.id
                ? null
                : { referenceId, claimId: claim.id },
            )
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
