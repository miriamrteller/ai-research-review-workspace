// ReviewSkeleton — the shape of the review screen while the document loads: question surface,
// caveat, three claim rows each with a margin card, and three source bars. Mirrors the real
// layout so nothing jumps when the data arrives. Hidden from assistive tech; the polite status
// in DocumentLoadStatus carries the announcement.
import { Skeleton, SkeletonLines } from './Skeleton'

function SourceCardSkeleton() {
  return (
    <div className="grid gap-3 rounded-md border-2 border-outline-variant bg-surface-container-lowest p-3">
      <Skeleton className="h-5 w-28 rounded-sm" />
      <SkeletonLines lines={2} />
      <div className="flex gap-1">
        <Skeleton className="h-5 w-16" />
        <Skeleton className="h-5 w-20" />
      </div>
    </div>
  )
}

function ClaimRowSkeleton() {
  return (
    <li className="grid gap-3 px-4 py-3 first:pt-6 last:pb-6 sm:px-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-6 lg:px-0 lg:py-2 lg:first:pt-6 lg:last:pb-6">
      <div className="grid content-start gap-3 lg:order-first">
        <SourceCardSkeleton />
      </div>
      <div className="grid content-start gap-3 border-l-4 border-transparent lg:mr-8 lg:pl-6">
        <Skeleton className="h-6 w-full" />
        <Skeleton className="h-6 w-11/12" />
        <Skeleton className="h-6 w-1/2" />
      </div>
    </li>
  )
}

function SourceBarSkeleton() {
  return (
    <div className="grid gap-2 bg-surface-container-high px-3 py-3">
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-3 w-1/2" />
      <Skeleton className="h-5 w-20" />
    </div>
  )
}

export function ReviewSkeleton() {
  return (
    <div
      aria-hidden="true"
      data-testid="review-skeleton"
      className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start"
    >
      <div className="grid gap-6">
        <div className="grid gap-3 rounded-lg bg-surface-container px-6 py-5">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-4 w-24" />
        </div>
        <div className="rounded-lg bg-surface-container-high px-6 py-4">
          <SkeletonLines lines={2} />
        </div>
        <ul className="relative isolate">
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 rounded-lg bg-surface-container-low shadow-elevation-1 lg:left-[calc(240px+1.5rem)]"
          />
          <ClaimRowSkeleton />
          <ClaimRowSkeleton />
          <ClaimRowSkeleton />
        </ul>
      </div>
      <div className="grid content-start gap-3 lg:py-8">
        <Skeleton className="h-7 w-28" />
        <div className="grid divide-y divide-outline-variant overflow-hidden rounded-md">
          <SourceBarSkeleton />
          <SourceBarSkeleton />
          <SourceBarSkeleton />
        </div>
      </div>
    </div>
  )
}
