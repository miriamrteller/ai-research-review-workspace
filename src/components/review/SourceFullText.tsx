// SourceFullText — the whole source document, with every quoted passage wrapped in <mark>.
// On open it scrolls the passage the reviewer came for into view and focuses it, and again
// when the reader asks for the next passage. Hidden
// "Start/End of cited passage" text makes the mark audible to screen readers.
import { useEffect, useRef } from 'react'
import { segmentByExcerpts } from '../../lib/markExcerpts'

export type SourceFullTextProps = {
  title: string
  fullText: string
  excerpts: readonly string[]
  /** Which excerpt to scroll to and focus. A new `request` object re-runs the scroll. */
  focusExcerpt: { index: number; request: object | null }
}

export function SourceFullText({ title, fullText, excerpts, focusExcerpt }: SourceFullTextProps) {
  const marks = useRef(new Map<number, HTMLElement>())
  const { segments, missing } = segmentByExcerpts(fullText, excerpts)

  // Keyed on the index and the request, not the wrapper object: the parent builds a new
  // wrapper on every render, and a highlight change must not pull focus back to the passage.
  const { index: focusIndex, request: focusRequest } = focusExcerpt
  useEffect(() => {
    const target = marks.current.get(focusIndex) ?? marks.current.values().next().value
    if (!target) return
    target.scrollIntoView({ block: 'center' })
    target.focus({ preventScroll: true })
  }, [focusIndex, focusRequest])

  return (
    // From `md` the paper takes the rest of the open panel; it never shrinks below about twelve
    // lines, so a short window scrolls the page instead of squeezing the text under the bars.
    <div className="grid md:flex md:min-h-72 md:flex-1 md:flex-col">
      <section
        aria-label={`Full text: ${title}`}
        className="max-h-[max(16rem,calc(100vh-30rem))] overflow-y-auto bg-surface-container-lowest px-3 py-2 type-body-large text-on-surface md:max-h-none md:min-h-0 md:flex-1 md:rounded-b-md"
      >
        <p>
          {segments.map((segment, i) =>
            segment.excerptIndexes === undefined ? (
              <span key={i}>{segment.text}</span>
            ) : (
              <mark
                key={i}
                tabIndex={-1}
                ref={(el) => {
                  for (const index of segment.excerptIndexes ?? []) {
                    if (el) marks.current.set(index, el)
                    else marks.current.delete(index)
                  }
                }}
                className="rounded-xs bg-primary-container text-on-primary-container underline decoration-2 underline-offset-2 outline-offset-2"
              >
                <span className="sr-only">Start of cited passage. </span>
                {segment.text}
                <span className="sr-only"> End of cited passage.</span>
              </mark>
            ),
          )}
        </p>
      </section>
      {missing.length > 0 ? (
        <div className="grid gap-1 bg-error-container px-4 py-3 text-on-error-container">
          <p className="type-label-large">Quoted, but not found in this text</p>
          <ul className="list-disc pl-5 type-body-small">
            {missing.map((i) => (
              <li key={i}>{excerpts[i]}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  )
}
