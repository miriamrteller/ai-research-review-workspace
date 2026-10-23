// SourceCitations — every badge a source carries, in the panel bar (Miriam's instruction):
// one line per citing claim with the claim's number, its certainty, and the support and stance
// this source gives it. Spans only, so it can sit inside the accordion trigger.
import type { Claim, ReferenceId } from '../../api/reviewDocument'
import { TrustBadge } from './TrustBadge'

export type SourceCitationsProps = {
  referenceId: ReferenceId
  claims: readonly Claim[]
}

export function SourceCitations({ referenceId, claims }: SourceCitationsProps) {
  const citing = claims.flatMap((claim, index) => {
    const source = claim.sources.find((s) => s.referenceId === referenceId)
    return source ? [{ claim, number: index + 1, source }] : []
  })

  return (
    <span className="grid gap-1">
      {citing.map(({ claim, number, source }) => (
        <span key={claim.id} className="flex flex-wrap items-center gap-1">
          <span className="mr-1 type-label-large text-on-surface">Claim {number}</span>
          <TrustBadge signal={claim.certainty} />
          <TrustBadge signal={source.support} />
          <TrustBadge signal={source.stance} />
        </span>
      ))}
    </span>
  )
}
