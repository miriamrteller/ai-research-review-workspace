// SourceUnavailable — what an open source shows in place of the full text when a source cannot
// be opened: a clear error, a faded placeholder where the paper would be, and the passages the
// AI quoted so the reviewer can still see what was relied on. Not a live region: the state is
// part of the data, not an event, and it is announced when the item is opened.
import { CircleAlert } from 'lucide-react'
import { SkeletonLines } from './Skeleton'

export type SourceUnavailableProps = {
  title: string
  excerpts: readonly string[]
}

export function SourceUnavailable({ title, excerpts }: SourceUnavailableProps) {
  return (
    <section
      aria-label={`Full text unavailable: ${title}`}
      className="grid content-start gap-3 bg-surface-container-lowest px-3 py-2 md:flex-1 md:overflow-y-auto md:rounded-b-md"
    >
      <p className="flex items-start gap-2 type-title-small text-error">
        <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        Full text could not be loaded
      </p>
      <p className="type-body-medium text-on-surface-variant">
        This source has no link, so the quoted passages cannot be checked against the original.
      </p>
      <SkeletonLines lines={4} className="opacity-60" />
      <ul aria-label="Quoted passages" className="grid gap-2">
        {excerpts.map((excerpt, i) => (
          <li key={i}>
            <blockquote className="border-l-4 border-outline-variant pl-3 type-body-medium text-on-surface">
              {excerpt}
            </blockquote>
          </li>
        ))}
      </ul>
    </section>
  )
}
