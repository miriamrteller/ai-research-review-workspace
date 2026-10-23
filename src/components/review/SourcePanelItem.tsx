// SourcePanelItem — one accordion item. Closed, it is a bar: title, type · year · venue, the
// reference check, then per citing claim its certainty, support and stance, and the source link
// (outside the button). Open, the bar stays as a top bar
// and the full text sits directly below it as a scrollable paper, with nothing wrapped around it.
import { Accordion } from '@base-ui/react/accordion'
import { ArrowUp, ChevronDown, ExternalLink } from 'lucide-react'
import type { Claim, Reference } from '../../api/reviewDocument'
import { cn } from '../../lib/cn'
import { SourceCitations } from './SourceCitations'
import { SourceFullText } from './SourceFullText'
import { SourceNumber } from './SourceNumber'
import { SourceUnavailable } from './SourceUnavailable'
import { TrustBadge } from './TrustBadge'
import { publishedYear, studyDesignLabel } from './labels'
import { claimSourceChipId, sourceCardId } from './sourceLinkIds'

export type SourcePanelItemProps = {
  /** Position in the panel; the same number appears on every chip that cites this source. */
  number: number
  reference: Reference
  claims: readonly Claim[]
  highlighted: boolean
  /** Which passage to land on when open: the first excerpt of this claim, else the first. */
  focusClaimId: Claim['id'] | null
  /** Changes whenever the reviewer asks to open this source again. */
  openRequest: object | null
  onHighlight: (on: boolean) => void
}

/** Below `lg` the panel sits after every claim, so a source opened from a claim offers the way back. */
function BackToClaim({ claims, claimId, referenceId }: BackToClaimProps) {
  const index = claims.findIndex((c) => c.id === claimId)
  if (index < 0) return null
  return (
    <button
      type="button"
      onClick={() => {
        // Whichever of chip or card is displayed at this width takes focus; a hidden one cannot.
        for (const id of [
          claimSourceChipId(claimId, referenceId),
          sourceCardId(claimId, referenceId),
        ]) {
          document.getElementById(id)?.focus()
          if (document.activeElement?.id === id) return
        }
      }}
      className="inline-flex items-center gap-1 rounded-sm px-1 type-label-large text-primary hover:bg-primary/8"
    >
      <ArrowUp aria-hidden="true" className="size-4" />
      Back to claim {index + 1}
    </button>
  )
}

type BackToClaimProps = {
  claims: readonly Claim[]
  claimId: Claim['id']
  referenceId: Reference['id']
}

export function SourcePanelItem({
  number,
  reference,
  claims,
  highlighted,
  focusClaimId,
  openRequest,
  onHighlight,
}: SourcePanelItemProps) {
  const excerpts = claims.flatMap((claim) =>
    claim.sources
      .filter((s) => s.referenceId === reference.id)
      .flatMap((s) => s.evidence.map((e) => ({ claimId: claim.id, excerpt: e.excerpt }))),
  )
  const focusIndex = Math.max(
    0,
    excerpts.findIndex((e) => e.claimId === focusClaimId),
  )

  return (
    <Accordion.Item
      value={reference.id}
      onPointerEnter={() => onHighlight(true)}
      onPointerLeave={() => onHighlight(false)}
      onFocus={() => onHighlight(true)}
      onBlur={() => onHighlight(false)}
      data-highlighted={highlighted || undefined}
      className={cn(
        // A bar when closed; when open the bar stays as a top bar above the paper of full text.
        'bg-surface-container-high',
        // From `lg` an open item fills the rest of the panel, so its full text gets the height.
        'lg:flex lg:flex-col lg:data-[open]:min-h-0 lg:data-[open]:flex-1',
        'transition-colors duration-(--md-sys-motion-duration-short4) ease-standard',
        highlighted && 'bg-primary/8 outline-2 -outline-offset-2 outline-primary',
      )}
    >
      <Accordion.Header className="m-0 px-3 pt-2 pb-1 lg:pt-1.5 lg:pb-0.5">
        <Accordion.Trigger className="grid w-full gap-1 rounded-sm text-left hover:bg-on-surface/8 lg:gap-0.5">
          <span className="flex items-start justify-between gap-2">
            <span className="flex items-start gap-2">
              <SourceNumber number={number} />{' '}
              <span className="type-title-small text-on-surface">{reference.title}</span>
            </span>
            <ChevronDown
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 transition-transform in-data-[panel-open]:rotate-180"
            />
          </span>
          <span className="type-body-small text-on-surface-variant">
            {studyDesignLabel[reference.datedSource.value]} ·{' '}
            {publishedYear(reference.datedSource.publishedOn)} · {reference.datedSource.venue}
          </span>
          <span className="flex flex-wrap gap-1">
            <TrustBadge signal={reference.verification} />
          </span>
          {/* All of the source's badges live in the bar, open or closed (Miriam's instruction). */}
          <SourceCitations referenceId={reference.id} claims={claims} />
        </Accordion.Trigger>
      </Accordion.Header>
      {/* Outside the heading, so the heading's name is the source alone (WCAG 2.4.6). */}
      <p className="px-3 pb-2 type-body-small lg:pb-1">
        {reference.availability === 'available' ? (
          <a
            href={reference.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-6 items-center gap-1 rounded-xs text-primary underline underline-offset-2"
          >
            Open original
            <ExternalLink aria-hidden="true" className="size-3.5" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        ) : (
          <span className="text-on-surface-variant">No link. This source could not be opened.</span>
        )}
      </p>

      <Accordion.Panel className="lg:flex lg:min-h-0 lg:flex-col">
        {reference.availability === 'available' ? (
          <SourceFullText
            title={reference.title}
            fullText={reference.fullText}
            excerpts={excerpts.map((e) => e.excerpt)}
            focusExcerpt={{ index: focusIndex, request: openRequest }}
          />
        ) : (
          <SourceUnavailable title={reference.title} excerpts={excerpts.map((e) => e.excerpt)} />
        )}
        {/* After the passage, so the next Tab from the focused mark reaches it. */}
        {focusClaimId ? (
          <div className="px-3 py-2 lg:hidden">
            <BackToClaim claims={claims} claimId={focusClaimId} referenceId={reference.id} />
          </div>
        ) : null}
      </Accordion.Panel>
    </Accordion.Item>
  )
}
