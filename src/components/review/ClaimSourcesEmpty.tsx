// ClaimSourcesEmpty — the margin when a claim arrived with no sources at all. The reviewer must
// see the gap, not an empty margin: the claim is unbacked and needs checking by hand.
import { CircleAlert } from 'lucide-react'

export function ClaimSourcesEmpty() {
  return (
    <div className="grid gap-1 rounded-md border-2 border-error bg-error-container p-3 text-on-error-container">
      <p className="flex items-start gap-2 type-title-small">
        <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        No sources
      </p>
      <p className="type-body-small">
        No source could be loaded for this claim. Check it by hand before approving.
      </p>
    </div>
  )
}
