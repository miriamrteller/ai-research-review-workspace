// ReviewSkeleton — the shape of the review screen while the document loads: question surface,
// caveat, and three claim rows, each with its band of source bars beside it (from `md`) or under
// it. Mirrors the real layout so nothing jumps when the data arrives. Hidden from assistive tech;
// the polite status in DocumentLoadStatus carries the announcement.
import { Skeleton, SkeletonLines } from './Skeleton'

function ClaimRowSkeleton() {
  return (
    <li className="mx-4 my-3 overflow-hidden rounded-lg border-2 border-outline-variant sm:mx-6 md:m-0 md:grid md:grid-cols-[minmax(0,1fr)_var(--sources-w)] md:gap-x-6 md:rounded-none md:border-0">
      <div className="grid content-start gap-3 px-4 py-3 md:pl-5">
        <Skeleton className="h-6 w-full" />
        <Skeleton className="h-6 w-11/12" />
        <Skeleton className="h-6 w-1/2" />
      </div>
      <div className="grid gap-2 bg-surface-container-high px-3 py-3 md:border-x-2 md:border-outline-variant">
        <Skeleton className="h-5 w-28 rounded-sm" />
        <div className="flex gap-1">
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-5 w-16" />
        </div>
        <Skeleton className="h-4 w-3/4" />
        <SkeletonLines lines={2} />
      </div>
    </li>
  )
}

export function ReviewSkeleton() {
  return (
    <div aria-hidden="true" data-testid="review-skeleton" className="grid gap-6">
      <div className="grid gap-3 rounded-lg bg-surface-container px-6 py-5">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-4 w-24" />
      </div>
      <ul className="relative isolate [--sources-w:22rem] lg:[--sources-w:36rem]">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 rounded-lg bg-surface-container-low shadow-elevation-1 md:right-[calc(var(--sources-w)+1.5rem)]"
        />
        <ClaimRowSkeleton />
        <ClaimRowSkeleton />
        <ClaimRowSkeleton />
      </ul>
    </div>
  )
}
