// BadgeKey — the key (legend) to every trust and certainty badge. A small button opens a
// popover with one striped table: a row group per signal, each badge as it appears on
// screen beside a one-line meaning. Click or Enter opens it (hover is an extra); Escape closes it and focus returns.
// Values come from the Zod enums, words and meanings from labels.ts: nothing is restated.
import { Popover } from '@base-ui/react/popover'
import { KeyRound } from 'lucide-react'
import { ClaimSupport, Grade, ReferenceCheck, Stance } from '../../api/reviewDocument'
import { buttonClass } from '../button-styles'
import {
  claimSupportLabel,
  claimSupportMeaning,
  gradeLabel,
  gradeMeaning,
  referenceCheckLabel,
  referenceCheckMeaning,
  stanceLabel,
  stanceMeaning,
} from './labels'
import { TrustBadge, type BadgeKind } from './TrustBadge'

type KeyRow = { badge: BadgeKind; word: string; meaning: string }
type KeyGroup = { title: string; question: string; rows: KeyRow[] }

const [gradeHigh, gradeLowered] = Grade.options
const gradeValues = [gradeHigh.shape.value.value, ...gradeLowered.shape.value.options]

// Same order as the badges read on screen, left to right: the claim's certainty first, then
// the source's reference check and claim support, then its stance.
const groups: KeyGroup[] = [
  {
    title: 'Certainty (GRADE)',
    question: 'How strong is the evidence behind this claim?',
    rows: gradeValues.map((value) => ({
      badge: { name: 'grade', value },
      word: gradeLabel[value],
      meaning: gradeMeaning[value],
    })),
  },
  {
    title: 'Reference check',
    question: 'Is this a real, current source?',
    rows: ReferenceCheck.shape.value.options.map((value) => ({
      badge: { name: 'reference-check', value },
      word: referenceCheckLabel[value],
      meaning: referenceCheckMeaning[value],
    })),
  },
  {
    title: 'Claim support',
    question: 'Does the cited passage say what the claim says?',
    rows: ClaimSupport.shape.value.options.map((value) => ({
      badge: { name: 'claim-support', value },
      word: claimSupportLabel[value],
      meaning: claimSupportMeaning[value],
    })),
  },
  {
    title: 'Stance',
    question: 'Does the source agree with the claim?',
    rows: Stance.shape.value.options.map((value) => ({
      badge: { name: 'stance', value },
      word: stanceLabel[value],
      meaning: stanceMeaning[value],
    })),
  },
]

export function BadgeKey() {
  return (
    <Popover.Root>
      <Popover.Trigger openOnHover delay={300} className={buttonClass('outlined', 'min-h-8 px-4')}>
        <KeyRound aria-hidden="true" className="size-4" />
        Badge key
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner side="bottom" align="end" sideOffset={8} className="z-10">
          <Popover.Popup
            className={
              'w-[min(92vw,36rem)] rounded-xl ' +
              'bg-surface-container-lowest p-5 text-on-surface shadow-elevation-3 outline-none'
            }
          >
            <Popover.Title className="type-title-medium">Badge key</Popover.Title>
            <Popover.Description className="type-body-small mt-1 text-on-surface-variant">
              Every badge on this screen and what it means, from top value to lowest.
            </Popover.Description>
            <table className="mt-4 w-full border-collapse overflow-hidden rounded-md type-body-small">
              <thead>
                <tr className="bg-surface-container-highest text-left">
                  <th scope="col" className="w-44 px-3 py-2 type-label-medium">
                    Badge
                  </th>
                  <th scope="col" className="px-3 py-2 type-label-medium">
                    Meaning
                  </th>
                </tr>
              </thead>
              {groups.map((group) => (
                <tbody key={group.title}>
                  <tr className="border-t border-outline-variant bg-surface-container-high">
                    <th
                      scope="rowgroup"
                      colSpan={2}
                      className="px-3 pt-3 pb-1.5 text-left font-normal"
                    >
                      <span className="type-label-large">{group.title}</span>{' '}
                      <span className="text-on-surface-variant">{group.question}</span>
                    </th>
                  </tr>
                  {group.rows.map((row) => (
                    <tr key={row.word} className="even:bg-surface-container">
                      <th scope="row" className="px-3 py-1.5 text-left align-top font-normal">
                        <TrustBadge signal={row.badge} />
                      </th>
                      <td className="px-3 py-1.5 align-top">{row.meaning}</td>
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}
