// BadgeKey — the key (legend) to every trust and certainty badge. A small button opens a
// popover with one table per signal: the badge as it appears on screen and a one-line
// meaning. Click or Enter opens it (hover is an extra); Escape closes it and focus returns.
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

const groups: KeyGroup[] = [
  {
    title: 'Reference check',
    question: 'Does the source exist and is it current?',
    rows: ReferenceCheck.shape.value.options.map((value) => ({
      badge: { name: 'reference-check', value },
      word: referenceCheckLabel[value],
      meaning: referenceCheckMeaning[value],
    })),
  },
  {
    title: 'Claim support',
    question: 'Does the source say what the claim says?',
    rows: ClaimSupport.shape.value.options.map((value) => ({
      badge: { name: 'claim-support', value },
      word: claimSupportLabel[value],
      meaning: claimSupportMeaning[value],
    })),
  },
  {
    title: 'Stance',
    question: 'Does the source agree or disagree?',
    rows: Stance.shape.value.options.map((value) => ({
      badge: { name: 'stance', value },
      word: stanceLabel[value],
      meaning: stanceMeaning[value],
    })),
  },
  {
    title: 'Certainty (GRADE)',
    question: 'How sure can the reviewer be of the whole claim?',
    rows: gradeValues.map((value) => ({
      badge: { name: 'grade', value },
      word: gradeLabel[value],
      meaning: gradeMeaning[value],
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
              'w-[min(92vw,44rem)] rounded-xl bg-surface-container-high p-5 text-on-surface ' +
              'shadow-elevation-3 outline-none'
            }
          >
            <Popover.Title className="type-title-medium">Badge key</Popover.Title>
            <Popover.Description className="type-body-small mt-1 text-on-surface-variant">
              Every badge on this screen, what it means, and its colour from top to lowest.
            </Popover.Description>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {groups.map((group) => (
                <table key={group.title} className="w-full border-collapse">
                  <caption className="mb-1.5 text-left type-label-medium text-on-surface-variant">
                    <span className="text-on-surface">{group.title}.</span> {group.question}
                  </caption>
                  <tbody>
                    {group.rows.map((row) => (
                      <tr key={row.word} className="align-top">
                        <th scope="row" className="py-0.5 pr-3 text-left font-normal">
                          <TrustBadge signal={row.badge} />
                        </th>
                        <td className="py-0.5 type-body-small">{row.meaning}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ))}
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}
