// ClaimText — one AI claim as the reviewer reads it. Hovering it highlights its source bars;
// hovering or focusing one of its bars, or opening one, highlights it. While highlighted, the
// words the highlighted sources back are underlined. An edited claim says who edited it and when.
import { Fragment } from 'react'
import type { Claim } from '../../api/reviewDocument'
import { cn } from '../../lib/cn'
import { segmentByExcerpts } from '../../lib/markExcerpts'
import { ActionByline } from './ActionByline'

export type ClaimTextProps = {
  claim: Claim
  /** 1-based position, read as "Claim n". */
  number: number
  highlighted: boolean
  /** Words of the claim to underline: the ones the highlighted sources back. */
  phrases: readonly string[]
  /** Every claim phrase a source backs, with that source's citation number. */
  cited: readonly { phrase: string; citation: number }[]
  onHighlight: (on: boolean) => void
}

export function ClaimText({
  claim,
  number,
  highlighted,
  phrases,
  cited,
  onHighlight,
}: ClaimTextProps) {
  const { segments } = segmentByExcerpts(
    claim.text,
    cited.map((c) => c.phrase),
  )
  return (
    <p
      id={claim.id}
      onPointerEnter={() => onHighlight(true)}
      onPointerLeave={() => onHighlight(false)}
      data-highlighted={highlighted || undefined}
      className={cn(
        'h-full rounded-tr-md border-l-4 py-2 pr-3 pl-4 type-headline-medium text-on-surface md:py-2 md:pr-0 md:pl-5 md:rounded-none md:type-title-large',
        'transition-colors duration-(--md-sys-motion-duration-short4) ease-standard',
        highlighted ? 'border-primary bg-primary/8' : 'border-transparent',
      )}
    >
      <span className="sr-only">Claim {number}. </span>
      {segments.map((segment, i) =>
        segment.excerptIndexes ? (
          <Fragment key={i}>
            <span
              className={cn(
                segment.excerptIndexes.some((x) => phrases.includes(cited[x]?.phrase ?? '')) &&
                  'underline decoration-primary decoration-2 underline-offset-4',
              )}
            >
              {segment.text}
            </span>
            {/* The citation numbers of the sources behind these words, matching the numbers on
                their cards. Visual only: the claim's source list pairs them for screen readers. */}
            <sup aria-hidden="true" className="ml-0.5 type-label-small text-primary">
              {[...new Set(segment.excerptIndexes.map((x) => cited[x]?.citation ?? 0))]
                .sort((a, b) => a - b)
                .join(',')}
            </sup>
          </Fragment>
        ) : (
          <Fragment key={i}>{segment.text}</Fragment>
        ),
      )}
      {claim.edit ? (
        <span className="mt-1 block type-label-large text-on-surface-variant">
          {' '}
          Edited <ActionByline action={claim.edit} />
        </span>
      ) : null}
    </p>
  )
}
