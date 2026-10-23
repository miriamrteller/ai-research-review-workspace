// EditedDisclaimer — shown at the top of the claim box once any claim's wording differs from what the
// sources were checked against (ADR 002): nothing re-checks them, the author has to.
import { TriangleAlert } from 'lucide-react'
import { cn } from '../../lib/cn'

export function EditedDisclaimer({ className }: { className?: string }) {
  return (
    <p
      className={cn(
        'mx-4 flex gap-2 rounded-md bg-surface-container-highest p-3 type-body-medium text-on-surface sm:mx-6 lg:mr-4 lg:ml-[calc(400px+2rem)]',
        className,
      )}
    >
      <TriangleAlert
        aria-hidden="true"
        className="mt-0.5 size-4 shrink-0 text-on-surface-variant"
      />
      <span>
        <strong>Sources are not re-checked automatically after editing.</strong> Checking that each
        source still supports the edited wording is the author&apos;s responsibility.
      </span>
    </p>
  )
}
