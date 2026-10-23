// ClaimEditBar — the top-right corner of the claim box in review: the state mark (Editing or
// Edited, icon plus word, never colour alone), Discard changes while editing, and the one
// Edit/Save button. It floats in the corner rather than taking a row, so the page at rest
// still fits a laptop screen; the first claim's text wraps around it. It is one element whose label changes, so focus stays on it after Save.
import { Check, Pencil, PencilLine } from 'lucide-react'
import type { Ref } from 'react'
import { cn } from '../../lib/cn'
import { Button } from '../Button'
import { editTone, type EditState } from './editState'

export type ClaimEditBarProps = {
  state: EditState
  toggleRef: Ref<HTMLButtonElement>
  onEdit: () => void
  onSave: () => void
  onDiscard: () => void
}

function EditMark({ state }: { state: Exclude<EditState, 'unedited'> }) {
  return (
    <p
      className={cn(
        'inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 type-label-large whitespace-nowrap',
        editTone[state].mark,
      )}
    >
      <PencilLine aria-hidden="true" className="size-4" />
      {state === 'editing' ? 'Editing' : 'Edited'}
    </p>
  )
}

/** Shorter than a standard button so it only meets the first line of the first claim. */
const compact = 'min-h-8 px-4'

export function ClaimEditBar({ state, toggleRef, onEdit, onSave, onDiscard }: ClaimEditBarProps) {
  const editing = state === 'editing'
  return (
    <div className="absolute top-1 right-2 z-10 flex flex-wrap items-center justify-end gap-2">
      {state === 'unedited' ? null : <EditMark state={state} />}
      {editing ? (
        <Button variant="text" className={compact} onClick={onDiscard}>
          Discard changes
        </Button>
      ) : null}
      <Button
        ref={toggleRef}
        variant={editing ? 'filled' : 'tonal'}
        className={compact}
        onClick={editing ? onSave : onEdit}
      >
        {editing ? (
          <Check aria-hidden="true" className="size-4" />
        ) : (
          <Pencil aria-hidden="true" className="size-4" />
        )}
        {editing ? 'Save' : 'Edit'}
      </Button>
    </div>
  )
}
