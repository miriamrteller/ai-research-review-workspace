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
      className="grid content-start gap-3 lg:flex lg:h-full lg:min-h-0 lg:flex-col lg:gap-2 lg:pb-18"
    >
      <h2 id="sources-heading" className="type-title-large text-on-surface lg:type-title-medium">
        Sources
      </h2>
      <Accordion.Root
        multiple={false}
        value={openSource ? [openSource.referenceId] : []}
        onValueChange={(value: ReferenceId[]) => {
          const [referenceId] = value
          onOpenSourceChange(referenceId ? { referenceId, claimId: null } : null)
        }}
        className="grid divide-y divide-outline-variant overflow-hidden rounded-md lg:flex lg:min-h-0 lg:flex-col"
      >
        {references.map((reference, index) => (
          <SourcePanelItem
            key={reference.id}
            number={index + 1}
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
