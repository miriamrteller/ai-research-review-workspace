// SourceBar — one source of one claim, in the claim's band of the Sources panel: the source's
// badges on one line (reference check, support, stance, and a flag when its full text cannot be
// opened), its title with type and year, and the passages the claim quotes. Click, Enter or Space
// opens the document at the quote; hover and focus only highlight (WCAG 3.2.1). Its button is
// the title alone; the badges and quotes are its description, so nothing is read twice.
import { ChevronDown, CircleAlert } from 'lucide-react'
import type { ClaimId, ClaimSource, Reference } from '../../api/reviewDocument'
import { cn } from '../../lib/cn'
import { TrustBadge } from './TrustBadge'
import { publishedYear, studyDesignLabel } from './labels'
import { sourceBarId } from './sourceBarId'

export type SourceBarProps = {
  claimId: ClaimId
  reference: Reference
  source: ClaimSource
  open: boolean
  highlighted: boolean
  onToggle: () => void
  onHighlight: (on: boolean) => void
}

export function SourceBar({
  claimId,
  reference,
  source,
  open,
  highlighted,
  onToggle,
  onHighlight,
}: SourceBarProps) {
  const id = sourceBarId(claimId, reference.id)
  return (
    // The button is the title alone, so its name is exactly its visible label (WCAG 2.5.3); its
    // ::after covers the whole bar, so a click anywhere on the bar opens it.
    <div
      onPointerEnter={() => onHighlight(true)}
      onPointerLeave={() => onHighlight(false)}
      data-highlighted={highlighted || undefined}
      className={cn(
        'relative grid gap-1 px-3 py-2 hover:bg-on-surface/8 lg:gap-0.5 lg:py-1',
        'transition-colors duration-(--md-sys-motion-duration-short4) ease-standard',
        highlighted && 'bg-primary/8 inset-ring-2 inset-ring-primary hover:bg-primary/8',
      )}
    >
      <ChevronDown
        aria-hidden="true"
        className={cn('absolute top-2.5 right-2 size-4 transition-transform', open && 'rotate-180')}
      />
      <span id={`${id}-signals`} className="flex flex-wrap gap-1 pr-6">
        {/* Spaces between badges, so a screen reader reads them as separate words. */}
        <TrustBadge signal={reference.verification} /> <TrustBadge signal={source.support} />{' '}
        <TrustBadge signal={source.stance} />{' '}
        {reference.availability === 'unavailable' ? (
          <span className="inline-flex items-center gap-1 px-0.5 type-label-medium text-error">
            <CircleAlert aria-hidden="true" className="size-3.5 shrink-0" />
            Full text unavailable
          </span>
        ) : null}
      </span>
      <span className="type-title-small text-on-surface">
        <button
          id={id}
          type="button"
          aria-expanded={open}
          aria-describedby={open ? `${id}-signals` : `${id}-signals ${id}-quotes`}
          onClick={onToggle}
          onFocus={() => onHighlight(true)}
          onBlur={() => onHighlight(false)}
          className="rounded-xs text-left after:absolute after:inset-0 after:content-['']"
        >
          {reference.title}
        </button>{' '}
        <span className="type-body-small text-on-surface-variant">
          · {studyDesignLabel[reference.datedSource.value]} ·{' '}
          {publishedYear(reference.datedSource.publishedOn)}
        </span>
      </span>
      {/* Open, the quotes are shown in place in the document instead. */}
      {open ? null : (
        <span id={`${id}-quotes`} className="grid gap-1 lg:gap-0">
          {source.evidence.map((e) => (
            <span key={e.excerpt} className="type-body-medium text-on-surface lg:type-body-small">
              “{e.excerpt}”{' '}
            </span>
          ))}
        </span>
      )}
    </div>
  )
}
