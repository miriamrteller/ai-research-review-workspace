// SourcePanel — the right-hand side panel: an accordion with one item per source. Controlled
// by the screen so a margin card can open an item; one item open at a time keeps "scrolled
// to the passage" unambiguous. On wide screens it sticks to the viewport, vertically
// centred, so it stays in the reviewer's line of sight while the claims scroll.
import { Accordion } from '@base-ui/react/accordion'
import type { Claim, Reference, ReferenceId } from '../../api/reviewDocument'
import type { ActiveLink } from '../../lib/linkedHighlight'
import { isReferenceHighlighted } from '../../lib/linkedHighlight'
import { SourcePanelItem } from './SourcePanelItem'

export type OpenSource = { referenceId: ReferenceId; claimId: Claim['id'] | null }

export type SourcePanelProps = {
  references: readonly Reference[]
  claims: readonly Claim[]
  active: ActiveLink | null
  openSource: OpenSource | null
  onActiveChange: (active: ActiveLink | null) => void
  onOpenSourceChange: (open: OpenSource | null) => void
}

export function SourcePanel({
  references,
  claims,
  active,
  openSource,
  onActiveChange,
  onOpenSourceChange,
}: SourcePanelProps) {
  return (
    <aside
      aria-labelledby="sources-heading"
      className="grid content-start gap-3 lg:sticky lg:top-0 lg:h-screen lg:content-center lg:overflow-y-auto lg:py-8"
    >
      <h2 id="sources-heading" className="type-title-large text-on-surface">
        Sources
      </h2>
      <Accordion.Root
        multiple={false}
        value={openSource ? [openSource.referenceId] : []}
        onValueChange={(value: ReferenceId[]) => {
          const [referenceId] = value
          onOpenSourceChange(referenceId ? { referenceId, claimId: null } : null)
        }}
        className="divide-y divide-outline-variant rounded-md bg-surface-container-low"
      >
        {references.map((reference) => (
          <SourcePanelItem
            key={reference.id}
            reference={reference}
            claims={claims}
            highlighted={isReferenceHighlighted(active, claims, reference.id)}
            focusClaimId={openSource?.referenceId === reference.id ? openSource.claimId : null}
            openRequest={openSource?.referenceId === reference.id ? openSource : null}
            onHighlight={(on) => onActiveChange(on ? { referenceId: reference.id } : null)}
          />
        ))}
      </Accordion.Root>
    </aside>
  )
}
