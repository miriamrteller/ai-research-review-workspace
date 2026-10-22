// markExcerpts.ts — split a source's full text around the passages a claim quotes, so the
// panel can wrap each one in <mark>. Pure string work; the component decides the markup.
// Two claims may quote the same passage: it is marked once and both excerpts point at it.

export type TextSegment = { text: string; excerptIndexes?: number[] }

export type SegmentedText = {
  segments: TextSegment[]
  /** Indexes of excerpts that do not appear verbatim in the text. */
  missing: number[]
}

export function segmentByExcerpts(fullText: string, excerpts: readonly string[]): SegmentedText {
  const found = excerpts
    .map((excerpt, excerptIndex) => ({ excerptIndex, excerpt, start: fullText.indexOf(excerpt) }))
    .filter(({ start }) => start >= 0)
    .sort((a, b) => a.start - b.start || b.excerpt.length - a.excerpt.length)

  const segments: TextSegment[] = []
  const placed = new Set<number>()
  let cursor = 0
  let last: TextSegment | undefined
  for (const { excerptIndex, excerpt, start } of found) {
    const end = start + excerpt.length
    if (start < cursor) {
      // Inside the passage just marked: the same quote (or part of it) from another claim.
      if (last?.excerptIndexes && end <= cursor) {
        last.excerptIndexes.push(excerptIndex)
        placed.add(excerptIndex)
      }
      continue
    }
    if (start > cursor) segments.push({ text: fullText.slice(cursor, start) })
    last = { text: excerpt, excerptIndexes: [excerptIndex] }
    segments.push(last)
    placed.add(excerptIndex)
    cursor = end
  }
  if (cursor < fullText.length) segments.push({ text: fullText.slice(cursor) })

  const missing = excerpts.map((_, i) => i).filter((i) => !placed.has(i))
  return { segments, missing }
}
