// SourceFullText — the whole source document, with every quoted passage wrapped in <mark>.
// On open it scrolls the passage the reviewer came for into view and focuses it. Hidden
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

  useEffect(() => {
    const target = marks.current.get(focusExcerpt.index) ?? marks.current.values().next().value
    if (!target) return
    target.scrollIntoView({ block: 'center' })
    target.focus({ preventScroll: true })
  }, [focusExcerpt])

  return (
    <div className="grid gap-3">
      <section
        aria-label={`Full text: ${title}`}
        className="max-h-[60vh] overflow-y-auto rounded-sm bg-surface-container-lowest p-4 type-body-medium text-on-surface"
      >
        <p>
          {segments.map((segment, i) =>
            segment.excerptIndex === undefined ? (
              <span key={i}>{segment.text}</span>
            ) : (
              <mark
                key={i}
                tabIndex={-1}
                ref={(el) => {
                  const index = segment.excerptIndex
                  if (index === undefined) return
                  if (el) marks.current.set(index, el)
                  else marks.current.delete(index)
                }}
                className="rounded-xs bg-tertiary-container text-on-tertiary-container underline decoration-2 underline-offset-2 outline-offset-2"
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
        <div className="grid gap-1 rounded-sm bg-error-container p-3 text-on-error-container">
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
