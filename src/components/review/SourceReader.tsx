// SourceReader — an open source. On a laptop or large tablet it covers the whole Sources panel,
// so the document gets every pixel of the column: the claim's certainty and the open bar on top,
// then the document paper flush beneath, scrolled to the quote, which is highlighted and focused.
// On smaller screens it opens in place inside the claim's region. Close, Escape or the bar
// itself closes it, and the screen returns focus to the bar.
import { ExternalLink } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Claim, ClaimSource, Reference } from '../../api/reviewDocument'
import { isEdited } from '../../api/reviewDocument'
import { CertaintyHead } from './CertaintyHead'
import { SourceBar } from './SourceBar'
import { SourceFullText } from './SourceFullText'
import { SourceUnavailable } from './SourceUnavailable'
import { sourceBarId } from './sourceBarId'

export type SourceReaderProps = {
  claim: Claim
  reference: Reference
  source: ClaimSource
  /** Changes whenever the reviewer opens this source again, so it lands on the quote again. */
  openRequest: object
  onClose: () => void
  onHighlight: (on: boolean) => void
}

const linkClass =
  'inline-flex min-h-6 items-center gap-1 rounded-xs text-primary underline underline-offset-2'

/** A text fragment, so a browser that supports it scrolls the original to the same quote. */
const quoteLink = (url: string, excerpt: string | undefined) =>
  excerpt ? `${url}#:~:text=${encodeURIComponent(excerpt)}` : url

export function SourceReader({
  claim,
  reference,
  source,
  openRequest,
  onClose,
  onHighlight,
}: SourceReaderProps) {
  const excerpts = source.evidence.map((e) => e.excerpt)
  const [passage, setPassage] = useState(0)
  const ref = useRef<HTMLDivElement>(null)

  // Escape closes the source while focus is anywhere inside it (the bar, links, the text).
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !ref.current?.contains(document.activeElement)) return
      event.preventDefault()
      onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  // With no text to land on, focus stays on the bar that opened it (now the reader's top bar),
  // never on <body>. With text, SourceFullText lands on the quote.
  const unavailable = reference.availability === 'unavailable'
  useEffect(() => {
    if (unavailable) document.getElementById(sourceBarId(claim.id, reference.id))?.focus()
  }, [unavailable, openRequest, claim.id, reference.id])

  return (
    <div
      ref={ref}
      className="grid bg-surface-container-high md:absolute md:inset-y-0 md:right-0 md:z-10 md:flex md:w-(--sources-w) md:flex-col md:rounded-lg md:border-2 md:border-outline"
    >
      {/* Below `md` the claim's band already shows this, right above. */}
      <div className="max-md:hidden">
        <CertaintyHead certainty={claim.certainty} edited={isEdited(claim)} />
      </div>
      <div className="border-outline-variant md:border-t">
        <SourceBar
          claimId={claim.id}
          reference={reference}
          source={source}
          open
          highlighted
          onToggle={onClose}
          onHighlight={onHighlight}
        />
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-3 pb-2 type-body-small">
        {excerpts.length > 1 ? (
          <>
            <output className="text-on-surface-variant">
              Passage {passage + 1} of {excerpts.length}
            </output>
            <button
              type="button"
              onClick={() => setPassage((p) => (p + 1) % excerpts.length)}
              className={linkClass}
            >
              Next passage
            </button>
          </>
        ) : null}
        {reference.availability === 'available' ? (
          <a
            href={quoteLink(reference.url, excerpts[passage])}
            target="_blank"
            rel="noreferrer"
            className={linkClass}
          >
            Open original
            <ExternalLink aria-hidden="true" className="size-3.5" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        ) : null}
        <button type="button" onClick={onClose} className={linkClass}>
          Close
        </button>
      </div>
      {reference.availability === 'available' ? (
        <SourceFullText
          title={reference.title}
          fullText={reference.fullText}
          excerpts={excerpts}
          focusExcerpt={{ index: passage, request: openRequest }}
        />
      ) : (
        <SourceUnavailable title={reference.title} excerpts={excerpts} />
      )}
    </div>
  )
}
