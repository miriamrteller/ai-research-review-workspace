// SourceCitations — which claims cite this source, with support and stance for each, so the
// reviewer compares the passage with the claim's badges without leaving the panel.
import type { Claim, ReferenceId } from '../../api/reviewDocument'
import { TrustBadge } from './TrustBadge'

export type SourceCitationsProps = {
  referenceId: ReferenceId
  claims: readonly Claim[]
}

export function SourceCitations({ referenceId, claims }: SourceCitationsProps) {
  const citing = claims
    .map((claim, index) => ({
      claim,
      number: index + 1,
      source: claim.sources.find((s) => s.referenceId === referenceId),
    }))
    .filter((c) => c.source !== undefined)

  return (
    <ul aria-label="Cited by" className="grid gap-2">
      {citing.map(({ claim, number, source }) =>
        source ? (
          <li key={claim.id} className="flex flex-wrap items-center gap-2">
            <span className="type-label-large text-on-surface">Claim {number}</span>
            <TrustBadge signal={source.support} />
            <TrustBadge signal={source.stance} />
          </li>
        ) : null,
      )}
    </ul>
  )
}
