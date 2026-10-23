// ApproveChecklist — the body of the Approve dialog. Each point the reviewer agrees to is a
// bulleted Base UI checkbox; Approve stays disabled until every point is ticked (Miriam's
// instruction). It renders inside the dialog popup, so closing the dialog resets the ticks.
import { Checkbox } from '@base-ui/react/checkbox'
import { Dialog } from '@base-ui/react/dialog'
import { Check } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { Button } from '../Button'
import { buttonClass } from '../button-styles'

export type ApproveChecklistProps = {
  /** The points to confirm, one checkbox each. */
  points: readonly string[]
  /** A request is running: nothing can change until it ends. */
  busy: boolean
  /** The request's progress or error, shown above the buttons. */
  requestState: ReactNode
  onApprove: () => void
}

export function ApproveChecklist({ points, busy, requestState, onApprove }: ApproveChecklistProps) {
  const legendId = useId()
  const hintId = useId()
  const [ticked, setTicked] = useState<ReadonlySet<number>>(new Set())
  const allTicked = ticked.size === points.length

  const toggle = (index: number, checked: boolean) =>
    setTicked((current) => {
      const next = new Set(current)
      if (checked) next.add(index)
      else next.delete(index)
      return next
    })

  return (
    <div className="grid gap-4">
      <fieldset className="grid gap-2" aria-labelledby={legendId}>
        <legend id={legendId} className="mb-1 type-label-large text-on-surface">
          Before you approve, confirm each point
        </legend>
        <ul className="grid gap-1">
          {points.map((point, index) => (
            <li key={point}>
              <label className="flex min-h-10 cursor-default items-start gap-3 py-1.5 type-body-medium">
                <Checkbox.Root
                  checked={ticked.has(index)}
                  onCheckedChange={(checked) => toggle(index, checked)}
                  disabled={busy}
                  className={
                    'mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-xs border-2 ' +
                    'border-on-surface-variant data-checked:border-primary data-checked:bg-primary ' +
                    'data-disabled:opacity-38'
                  }
                >
                  <Checkbox.Indicator className="text-on-primary data-unchecked:hidden">
                    <Check aria-hidden="true" className="size-3.5" strokeWidth={3} />
                  </Checkbox.Indicator>
                </Checkbox.Root>
                <span>{point}</span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
      {requestState}
      <p id={hintId} className="type-body-small text-on-surface-variant">
        {allTicked
          ? 'All points confirmed.'
          : `${points.length - ticked.size} of ${points.length} points still to confirm.`}
      </p>
      <div className="flex justify-end gap-2">
        <Dialog.Close className={buttonClass('text')} disabled={busy}>
          Cancel
        </Dialog.Close>
        <Button onClick={onApprove} disabled={busy || !allTicked} aria-describedby={hintId}>
          Approve
        </Button>
      </div>
    </div>
  )
}
