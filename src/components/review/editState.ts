// editState.ts — the three looks of the claim box while the document is in review (ADR 002):
// as the AI wrote it, open for editing, and edited but not approved yet.
export type EditState = 'unedited' | 'editing' | 'edited'

/** Paper (outline and tint) and corner-mark classes per edit state. Unedited keeps the default. */
export const editTone: Record<Exclude<EditState, 'unedited'>, { paper: string; mark: string }> = {
  editing: {
    paper: 'border-primary bg-surface-container-lowest',
    mark: 'bg-primary-container text-on-primary-container',
  },
  // A neutral outline on the normal paper: with the Edited mark and the byline it is the visual
  // difference an edit keeps (Miriam found the tertiary tint too overt).
  edited: {
    paper: 'border-outline',
    mark: 'bg-secondary-container text-on-secondary-container',
  },
}
