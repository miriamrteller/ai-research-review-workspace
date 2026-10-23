// SourceBar — one source of one claim, in the claim's band of the Sources panel: its title with
// type and year, then its badges (reference check, support, stance, and a flag when its full
// text cannot be opened), then on the next lines the passages the claim quotes, in quotation
// marks. Click, Enter or Space
// opens the document at the quote; hover and focus only highlight (WCAG 3.2.1). Its button is
// the title alone; the badges and quotes are its description, so nothing is read twice.
// Compact, it leaves out the quotes, for the list of every source beside an open one.
import { ChevronDown, CircleAlert } from 'lucide-react'
import type { ClaimId, ClaimSource, Grade, Reference } from '../../api/reviewDocument'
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
  /** The claim's certainty, shown in every card so it is never unclear which source it sits
   * with (Miriam, 2026-10-23). */
  certainty: Grade
  /** The claim was edited after its sources were checked (ADR 002). */
  edited: boolean
  /** Leaves out the quotes, for the list of all sources beside an open one. */
  compact?: boolean
}

export function SourceBar({
  claimId,
  reference,
  source,
  open,
  highlighted,
  onToggle,
  onHighlight,
  certainty,
  edited,
  compact = false,
}: SourceBarProps) {
  const id = sourceBarId(claimId, reference.id) + (compact ? '-compact' : '')
  return (
    // The button is the title alone, so its name is exactly its visible label (WCAG 2.5.3); its
    // ::after covers the whole bar, so a click anywhere on the bar opens it.
    <div
      onPointerEnter={() => onHighlight(true)}
      onPointerLeave={() => onHighlight(false)}
      data-highlighted={highlighted || undefined}
      className={cn(
        'relative grid gap-0.5 px-3 py-1.5 hover:bg-on-surface/8 lg:gap-0 lg:py-1',
        'transition-colors duration-(--md-sys-motion-duration-short4) ease-standard',
        highlighted && 'bg-primary/8 inset-ring-2 inset-ring-primary hover:bg-primary/8',
      )}
    >
      <ChevronDown
        aria-hidden="true"
        className={cn('absolute top-2 right-2 size-4 transition-transform', open && 'rotate-180')}
      />
      <span id={`${id}-certainty`} className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 pr-6">
        <TrustBadge signal={certainty} />{' '}
        {certainty.value === 'high' ? null : (
          <span className="min-w-0 flex-1 basis-48 type-body-small text-on-surface-variant">
            {certainty.reasonLowered}
          </span>
        )}
        {edited ? (
          <span className="basis-full type-label-medium text-on-surface-variant">
            Edited, sources not re-checked
          </span>
        ) : null}
      </span>
      {/* These lines are the same open, closed or compact: only the quotes come and go. */}
      <span className="flex flex-wrap items-center gap-x-2 gap-y-1 pr-6">
        <span className="type-title-small text-on-surface">
          <button
            id={id}
            type="button"
            aria-expanded={open}
            aria-describedby={
              open || compact
                ? `${id}-certainty ${id}-signals`
                : `${id}-certainty ${id}-signals ${id}-quotes`
            }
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
        <span id={`${id}-signals`} className="flex flex-wrap gap-1">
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
      </span>
      {/* Open, the quotes are shown in place in the document instead; compact leaves them out. */}
      {open || compact ? null : (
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
