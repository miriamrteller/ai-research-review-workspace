// SourcePanelItem — one accordion item: title, type · year · venue and trust badges in the
// header, the source link outside the button, and the full text when expanded.
import { Accordion } from '@base-ui/react/accordion'
import { ChevronDown, ExternalLink } from 'lucide-react'
import type { Claim, Reference } from '../../api/reviewDocument'
import { cn } from '../../lib/cn'
import { SourceCitations } from './SourceCitations'
import { SourceFullText } from './SourceFullText'
import { TrustBadge } from './TrustBadge'
import { publishedYear, studyDesignLabel } from './labels'

export type SourcePanelItemProps = {
  reference: Reference
  claims: readonly Claim[]
  highlighted: boolean
  /** Which passage to land on when open: the first excerpt of this claim, else the first. */
  focusClaimId: Claim['id'] | null
  /** Changes whenever the reviewer asks to open this source again. */
  openRequest: object | null
  onHighlight: (on: boolean) => void
}

export function SourcePanelItem({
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
  const check = reference.verification.value

  return (
    <Accordion.Item
      value={reference.id}
      onPointerEnter={() => onHighlight(true)}
      onPointerLeave={() => onHighlight(false)}
      onFocus={() => onHighlight(true)}
      onBlur={() => onHighlight(false)}
      data-highlighted={highlighted || undefined}
      className={cn(
        // One outlined box per source, like the margin cards: the border follows the
        // reference check and turns primary while its claim is highlighted.
        'grid gap-2 rounded-md border-2 bg-surface-container-lowest p-2',
        'transition-colors duration-(--md-sys-motion-duration-short4) ease-standard',
        highlighted
          ? 'border-primary bg-primary/8'
          : {
              verified: 'border-outline',
              unresolved: 'border-caution',
              retracted: 'border-error',
            }[check],
      )}
    >
      <Accordion.Header className="m-0">
        <Accordion.Trigger className="grid w-full gap-1 rounded-sm p-2 text-left hover:bg-on-surface/8">
          <span className="flex items-start justify-between gap-2">
            <span className="type-title-small text-on-surface">{reference.title}</span>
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
        </Accordion.Trigger>
      </Accordion.Header>

      <p className="px-2 type-body-small">
        {reference.availability === 'available' ? (
          <a
            href={reference.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-xs text-primary underline underline-offset-2"
          >
            Open original
            <ExternalLink aria-hidden="true" className="size-3.5" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        ) : (
          <span className="text-on-surface-variant">No link. This source could not be opened.</span>
        )}
      </p>

      <Accordion.Panel className="grid gap-3 px-2">
        <SourceCitations referenceId={reference.id} claims={claims} />
        {reference.availability === 'available' ? (
          <SourceFullText
            title={reference.title}
            fullText={reference.fullText}
            excerpts={excerpts.map((e) => e.excerpt)}
            focusExcerpt={{ index: focusIndex, request: openRequest }}
          />
        ) : (
          <div className="grid gap-2">
            <p className="type-body-medium text-on-surface-variant">
              The full text is not available, so the quoted passages cannot be checked here.
            </p>
            <ul aria-label="Quoted passages" className="grid gap-2">
              {excerpts.map((e, i) => (
                <li key={i}>
                  <blockquote className="border-l-4 border-outline-variant pl-3 type-body-medium">
                    {e.excerpt}
                  </blockquote>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Accordion.Panel>
    </Accordion.Item>
  )
}
