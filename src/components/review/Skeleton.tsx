// Skeleton — grey placeholder blocks shown while real content loads. Decorative only: the
// live status (<output aria-busy>) tells assistive tech what is happening, so every skeleton
// is aria-hidden. The pulse stops under prefers-reduced-motion.
import { cn } from '../../lib/cn'

export type SkeletonProps = { className?: string }

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'animate-pulse rounded-sm bg-surface-container-highest motion-reduce:animate-none',
        className,
      )}
    />
  )
}

/** A few lines of text, the last one shorter, as a paragraph placeholder. */
export function SkeletonLines({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div aria-hidden="true" className={cn('grid gap-2', className)}>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} className={cn('h-3', i === lines - 1 ? 'w-2/3' : 'w-full')} />
      ))}
    </div>
  )
}
