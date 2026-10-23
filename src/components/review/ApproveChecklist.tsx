// ApproveChecklist — the body of the Approve dialog: the points approving means, as a bulleted
// list, an optional note saved with the approval, then one Base UI checkbox at the end that
// confirms them all (Miriam's instruction). Approve stays disabled until the box is ticked. It renders
// inside the dialog popup, so closing the dialog clears the tick and the note.
import { Checkbox } from '@base-ui/react/checkbox'
import { Dialog } from '@base-ui/react/dialog'
import { Check } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { Button } from '../Button'
import { buttonClass } from '../button-styles'
import { TextAreaField } from '../TextField'

export type ApproveChecklistProps = {
  /** What approving means, read before confirming. */
  points: readonly string[]
  /** A request is running: nothing can change until it ends. */
  busy: boolean
  /** The request's progress or error, shown above the buttons. */
  requestState: ReactNode
  /** The note, trimmed; undefined when left empty. */
  onApprove: (note?: string) => void
}

export function ApproveChecklist({ points, busy, requestState, onApprove }: ApproveChecklistProps) {
  const pointsId = useId()
  const noteId = useId()
  const hintId = useId()
  const boxId = useId()
  const [confirmed, setConfirmed] = useState(false)
  const [note, setNote] = useState('')

  return (
    <div className="grid gap-4">
      <div className="grid gap-1">
        <p id={pointsId} className="type-label-large text-on-surface">
          Approving means
        </p>
        <ul aria-labelledby={pointsId} className="grid list-disc gap-1 pl-5 type-body-medium">
          {points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </div>
      <TextAreaField
        id={noteId}
        label="Note (optional)"
        supportingText="Saved with your name and the time."
        rows={2}
        value={note}
        onChange={(event) => setNote(event.target.value)}
        disabled={busy}
      />
      <label
        htmlFor={boxId}
        className="flex min-h-10 cursor-default items-start gap-3 py-1.5 type-body-medium"
      >
        <Checkbox.Root
          id={boxId}
          checked={confirmed}
          onCheckedChange={setConfirmed}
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
        <span>I confirm all of the above.</span>
      </label>
      {requestState}
      <p id={hintId} className="type-body-small text-on-surface-variant">
        {confirmed ? 'Confirmed.' : 'Tick the box to confirm before you approve.'}
      </p>
      <div className="flex justify-end gap-2">
        <Dialog.Close className={buttonClass('text')} disabled={busy}>
          Cancel
        </Dialog.Close>
        <Button
          onClick={() => onApprove(note.trim() || undefined)}
          disabled={busy || !confirmed}
          aria-describedby={hintId}
        >
          Approve
        </Button>
      </div>
    </div>
  )
}
