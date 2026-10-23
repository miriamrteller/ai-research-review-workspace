// ClaimField — one claim open for editing: a borderless textarea that grows with its text,
// labelled "Claim n of N" and described by the claim's margin cards (ADR 002). The focused
// claim gets a 10% primary tint and a 2px primary line, and an outline in forced colours.
import { useId, useLayoutEffect, useRef } from 'react'
import { cn } from '../../lib/cn'

export type ClaimFieldProps = {
  number: number
  total: number
  value: string
  /** The margin cards' container, so a screen reader hears what the claim cites. */
  describedBy: string
  /** Save was refused because this claim is empty. */
  empty: boolean
  onChange: (text: string) => void
  /** Escape discards the open form (ADR 002). */
  onEscape: () => void
}

export function ClaimField({
  number,
  total,
  value,
  describedBy,
  empty,
  onChange,
  onEscape,
}: ClaimFieldProps) {
  const id = useId()
  const ref = useRef<HTMLTextAreaElement>(null)

  // Auto-grow: the box is always as tall as its text, so the block reads like the paragraph.
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [value])

  return (
    <div
      className={cn(
        'grid content-start gap-1 rounded-r-sm border-l-2 py-2 pl-[calc(1rem+2px)] lg:mr-6 lg:py-1 lg:pl-[calc(1.25rem+2px)]',
        'transition-colors duration-(--md-sys-motion-duration-short4) ease-standard',
        'hover:bg-on-surface/4 focus-within:bg-primary/10 focus-within:hover:bg-primary/10',
        'forced-colors:focus-within:outline-2 forced-colors:focus-within:outline-solid',
        empty ? 'border-error' : 'border-transparent focus-within:border-primary',
      )}
    >
      <label htmlFor={id} className="type-label-large text-on-surface-variant">
        Claim {number} of {total}
      </label>
      <textarea
        id={id}
        ref={ref}
        rows={1}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== 'Escape') return
          event.preventDefault()
          onEscape()
        }}
        aria-invalid={empty || undefined}
        aria-describedby={empty ? `${id}-error ${describedBy}` : describedBy}
        className="block w-full resize-none overflow-hidden bg-transparent type-headline-medium text-on-surface outline-none lg:type-title-large"
      />
      {empty ? (
        <p id={`${id}-error`} className="type-body-small text-error">
          A claim cannot be empty. Write it again, or discard your changes.
        </p>
      ) : null}
    </div>
  )
}
