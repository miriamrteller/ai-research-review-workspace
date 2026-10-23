// ReviewActions — the reviewer's decision: Approve (a checklist to confirm) or Revise (asks for
// a reason). Each opens a Base UI dialog; the dialog stays open while the request runs and
// shows the error, with the same button as the retry, so focus is never lost. Once the
// document is decided the buttons go away and focus lands on the status line. While the claims
// are open for editing both are disabled and a note says why (ADR 002: text in an open form
// is never sent); saved edits show "Changes not approved yet" in the same polite region.
import { Dialog } from '@base-ui/react/dialog'
import { CircleAlert, LoaderCircle } from 'lucide-react'
import { useId, useState, type FormEvent, type ReactNode, type RefObject } from 'react'
import { cn } from '../../lib/cn'
import { describeError } from '../../lib/describeError'
import { Button } from '../Button'
import { buttonClass } from '../button-styles'
import { TextAreaField } from '../TextField'
import { ApproveChecklist } from './ApproveChecklist'
import type { EditState } from './editState'

export type ReviewActionsProps = {
  /** Which request is running, if any. Only one can run at a time. */
  pending: 'approve' | 'revise' | null
  /** The last failed request, cleared when a new one starts. */
  error: unknown
  /** Where focus goes when a dialog closes after a decision: the status line. */
  finalFocus: RefObject<HTMLElement | null>
  /** Editing blocks both decisions; saved edits are named in the confirmation. */
  editState: EditState
  editedCount: number
  /** The reviewer's optional note, already trimmed; undefined when left empty. */
  onApprove: (note?: string) => void
  onRevise: (reason: string) => void
}

const editNote: Record<EditState, string> = {
  unedited: '',
  editing: 'Edits are unsaved. Save or discard them before you approve.',
  edited: 'Changes not approved yet.',
}

/** What approving means, listed above the one box that confirms them all. */
const approvePoints = (editedCount: number): string[] => [
  'The claims are published as they are shown.',
  'The document becomes read-only, with your name and the time recorded.',
  ...(editedCount === 0
    ? []
    : [`${editedCount === 1 ? '1 claim was' : `${editedCount} claims were`} edited.`]),
]

const popupClass =
  'fixed top-1/2 left-1/2 grid w-[min(90vw,28rem)] -translate-x-1/2 -translate-y-1/2 gap-4 ' +
  'rounded-xl bg-surface-container-high p-6 text-on-surface shadow-elevation-3 outline-none'

/** The request's progress or failure, inside the dialog, in one live region each. */
function RequestState({
  pending,
  error,
  label,
}: {
  pending: boolean
  error: unknown
  label: string
}) {
  if (pending)
    return (
      <output
        aria-busy="true"
        className="flex items-center gap-2 type-body-medium text-on-surface-variant"
      >
        <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
        {label}
      </output>
    )
  if (error)
    return (
      <p
        role="alert"
        className="flex gap-2 rounded-md bg-error-container p-3 type-body-medium text-on-error-container"
      >
        <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <span>{describeError(error)} Nothing has changed. Try again.</span>
      </p>
    )
  return null
}

type DecisionDialogProps = {
  trigger: string
  triggerVariant: 'filled' | 'outlined'
  title: string
  description: string
  finalFocus: RefObject<HTMLElement | null>
  disabled: boolean
  describedBy: string | undefined
  children: ReactNode
}

/** One modal per decision. Base UI gives the focus trap, Escape and title/description wiring. */
function DecisionDialog({
  trigger,
  triggerVariant,
  title,
  description,
  finalFocus,
  disabled,
  describedBy,
  children,
}: DecisionDialogProps) {
  return (
    <Dialog.Root>
      <Dialog.Trigger
        className={buttonClass(triggerVariant)}
        disabled={disabled}
        aria-describedby={describedBy}
      >
        {trigger}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 bg-scrim/32" />
        <Dialog.Popup className={popupClass} finalFocus={finalFocus}>
          <Dialog.Title className="type-headline-small">{title}</Dialog.Title>
          <Dialog.Description className="type-body-medium text-on-surface-variant">
            {description}
          </Dialog.Description>
          {children}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export function ReviewActions({
  pending,
  error,
  finalFocus,
  editState,
  editedCount,
  onApprove,
  onRevise,
}: ReviewActionsProps) {
  const reasonId = useId()
  const noteId = useId()
  const note = editNote[editState]
  const editing = editState === 'editing'
  const [reason, setReason] = useState('')
  const [reasonMissing, setReasonMissing] = useState(false)

  const submitRevise = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = reason.trim()
    if (!trimmed) {
      setReasonMissing(true)
      return
    }
    setReasonMissing(false)
    onRevise(trimmed)
  }

  return (
    <div className="flex flex-wrap items-center justify-end gap-3">
      <DecisionDialog
        trigger="Approve"
        triggerVariant="filled"
        title="Approve this review?"
        description="Read what approving means, tick the box to confirm, and add a note if you want one."
        finalFocus={finalFocus}
        disabled={editing}
        describedBy={note ? noteId : undefined}
      >
        <ApproveChecklist
          points={approvePoints(editedCount)}
          busy={pending !== null}
          onApprove={onApprove}
          requestState={
            <RequestState
              pending={pending === 'approve'}
              error={pending ? null : error}
              label="Approving…"
            />
          }
        />
      </DecisionDialog>

      <DecisionDialog
        trigger="Revise"
        triggerVariant="outlined"
        title="Send this review back for revision?"
        description="Say what needs to change. The document becomes read-only until it is revised, with your name, the time and the reason recorded."
        finalFocus={finalFocus}
        disabled={editing}
        describedBy={editing ? noteId : undefined}
      >
        <form onSubmit={submitRevise} noValidate className="grid gap-4">
          <TextAreaField
            id={reasonId}
            label="Reason for revision"
            rows={4}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            aria-invalid={reasonMissing || undefined}
            aria-describedby={reasonMissing ? `${reasonId}-error` : undefined}
            disabled={pending !== null}
          />
          {reasonMissing && (
            <p id={`${reasonId}-error`} role="alert" className="type-body-small text-error">
              Enter a reason so the author knows what to change.
            </p>
          )}
          <RequestState
            pending={pending === 'revise'}
            error={pending ? null : error}
            label="Sending for revision…"
          />
          <div className="flex justify-end gap-2">
            <Dialog.Close className={buttonClass('text')} disabled={pending !== null}>
              Cancel
            </Dialog.Close>
            <Button type="submit" disabled={pending !== null}>
              Send for revision
            </Button>
          </div>
        </form>
      </DecisionDialog>
      {/* One polite status, always present, so each change of note is announced. An output
          rather than aria-live, so a modal dialog can still hide the page behind it. */}
      <output
        className={cn(
          'type-body-medium sm:order-first sm:mr-auto',
          editing ? 'text-on-surface' : 'text-on-surface-variant',
        )}
      >
        {/* The id sits on a span: an output's own name comes from a label, not its text. */}
        <span id={noteId}>{note}</span>
      </output>
    </div>
  )
}
