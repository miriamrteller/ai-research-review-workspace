// EditedDisclaimer — shown at the top of the claim box once any claim's wording differs from what the
// sources were checked against (ADR 002): nothing re-checks them, the author has to.
import { TriangleAlert } from 'lucide-react'
import { cn } from '../../lib/cn'

export function EditedDisclaimer({ className }: { className?: string }) {
  return (
    <p
      className={cn(
        'mx-4 flex gap-2 rounded-md bg-tertiary-container p-3 type-body-medium text-on-tertiary-container sm:mx-6 lg:mr-8 lg:ml-[calc(240px+2.75rem)]',
        className,
      )}
    >
      <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <span>
        <strong>Sources are not re-checked automatically after editing.</strong> Checking that each
        source still supports the edited wording is the author&apos;s responsibility.
      </span>
    </p>
  )
}
