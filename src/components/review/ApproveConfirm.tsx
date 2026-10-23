// ApproveConfirm — the body of the Approve dialog: what approving does, as a plain list, an
// optional note, and one checkbox at the end that confirms all of it (Miriam's instruction,
// replacing one checkbox per point). Approve stays disabled until it is ticked. It renders
// inside the dialog popup, so closing the dialog clears the tick and the note.
import { Checkbox } from '@base-ui/react/checkbox'
import { Dialog } from '@base-ui/react/dialog'
import { Check } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { Button } from '../Button'
import { buttonClass } from '../button-styles'
import { TextAreaField } from '../TextField'

export type ApproveConfirmProps = {
  /** What approving does, read before the one confirmation. */
  points: readonly string[]
  /** A request is running: nothing can change until it ends. */
  busy: boolean
  /** The request's progress or error, shown above the buttons. */
  requestState: ReactNode
  /** The note is undefined when the reviewer left it blank. */
  onApprove: (note: string | undefined) => void
}

const confirmLabel = 'I have read the points above and confirm them.'

export function ApproveConfirm({ points, busy, requestState, onApprove }: ApproveConfirmProps) {
  const listId = useId()
  const noteId = useId()
  const hintId = useId()
  const [confirmed, setConfirmed] = useState(false)
  const [note, setNote] = useState('')

  return (
    <div className="grid gap-4">
      <div className="grid gap-1">
        <p id={listId} className="type-label-large text-on-surface">
          When you approve
        </p>
        <ul aria-labelledby={listId} className="grid list-disc gap-1 pl-5 type-body-medium">
          {points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </div>
      <TextAreaField
        id={noteId}
        label="Note (optional)"
        supportingText="Saved with your name and the time."
        rows={3}
        value={note}
        onChange={(event) => setNote(event.target.value)}
        disabled={busy}
      />
      <label className="flex min-h-10 cursor-default items-start gap-3 py-1.5 type-body-medium">
        <Checkbox.Root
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
        <span>{confirmLabel}</span>
      </label>
      {requestState}
      <p id={hintId} className="type-body-small text-on-surface-variant">
        {confirmed ? 'Confirmed.' : 'Tick the confirmation to approve.'}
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
