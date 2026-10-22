// markExcerpts.ts — split a source's full text around the passages a claim quotes, so the
// panel can wrap each one in <mark>. Pure string work; the component decides the markup.

export type TextSegment = { text: string; excerptIndex?: number }

export type SegmentedText = {
  segments: TextSegment[]
  /** Indexes of excerpts that do not appear verbatim in the text. */
  missing: number[]
}

export function segmentByExcerpts(fullText: string, excerpts: readonly string[]): SegmentedText {
  const found = excerpts
    .map((excerpt, excerptIndex) => ({ excerptIndex, start: fullText.indexOf(excerpt) }))
    .filter(({ start }) => start >= 0)
    .sort((a, b) => a.start - b.start)

  const segments: TextSegment[] = []
  const placed = new Set<number>()
  let cursor = 0
  for (const { excerptIndex, start } of found) {
    if (start < cursor) continue // overlaps a passage already marked
    const excerpt = excerpts[excerptIndex] ?? ''
    if (start > cursor) segments.push({ text: fullText.slice(cursor, start) })
    segments.push({ text: excerpt, excerptIndex })
    placed.add(excerptIndex)
    cursor = start + excerpt.length
  }
  if (cursor < fullText.length) segments.push({ text: fullText.slice(cursor) })

  const missing = excerpts.map((_, i) => i).filter((i) => !placed.has(i))
  return { segments, missing }
}
