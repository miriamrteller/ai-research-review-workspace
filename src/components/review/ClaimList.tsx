// ClaimList — the AI answer as an ordered list of claims, one ClaimRow each, keyed by claim.id.
// From `md` two columns: the claims on the left, and on the right the Sources panel, built from
// each claim's band so every source sits level with its claim (ADR 001). The claim column sits
// on a "paper" (an elevated surface behind it, not behind the panel); below `md` the paper spans
// the whole list. The paper has a look per state: in review it is
// unedited, editing or edited (ADR 002), with the Edit/Save button in its top-right corner;
// once decided it is tinted for the decision, with a tick or lock and the word in that corner.
// A header (the AI caveat) shares the top row with that corner, so it is read before any claim
// and the sticky decision bar at the bottom never covers it.
// While in review, the decision buttons sit on the paper's bottom edge as a sticky bar, so they
// stay in view while the claims are on screen and rest under the last claim at the end.
import { useEffect, useRef, type ReactNode } from 'react'
import type {
  Claim,
  ClaimId,
  DocumentStatus,
  Reference,
  ReferenceId,
} from '../../api/reviewDocument'
import { isEdited } from '../../api/reviewDocument'
import { cn } from '../../lib/cn'
import type { ActiveLink } from '../../lib/linkedHighlight'
import { ClaimEditBar } from './ClaimEditBar'
import { ClaimRow } from './ClaimRow'
import { DecisionMark } from './DecisionMark'
import { EditedDisclaimer } from './EditedDisclaimer'
import { SourceNav } from './SourceNav'
import { decisionTone } from './decision'
import { editTone, type EditState } from './editState'

/** Editing controls; only passed while the document is in review. */
export type ClaimListEdit = {
  state: EditState
  /** Claims Save refused because they are empty. */
  emptyIds: ReadonlySet<ClaimId>
  /** How many times Save was refused; each refusal moves focus to the first empty claim. */
  refusals: number
  onEdit: () => void
  onSave: () => void
  onDiscard: () => void
  onTextChange: (id: ClaimId, text: string) => void
}

/** The open source: which claim's bar opened it. A new object each time it is opened. */
export type OpenSource = { claimId: ClaimId; referenceId: ReferenceId }

export type ClaimListProps = {
  claims: readonly Claim[]
  status: DocumentStatus
  referenceById: ReadonlyMap<ReferenceId, Reference>
  active: ActiveLink | null
  openSource: OpenSource | null
  onActiveChange: (active: ActiveLink | null) => void
  onToggleSource: (claim: Claim, referenceId: ReferenceId) => void
  onCloseSource: () => void
  edit?: ClaimListEdit
  /** Shown at the top of the paper, beside the corner controls, before the claims. */
  header?: ReactNode
  /** Shown at the top of the Sources panel column (the badge key). */
  sourcesHeader?: ReactNode
  /** The decision buttons, shown as a sticky bar on the paper's bottom edge. */
  actions?: ReactNode
}

export function ClaimList({
  claims,
  status,
  referenceById,
  active,
  openSource,
  onActiveChange,
  onToggleSource,
  onCloseSource,
  edit,
  header,
  sourcesHeader,
  actions,
}: ClaimListProps) {
  const decided = status === 'review' ? null : status
  const editState = edit?.state ?? null
  const editing = editState === 'editing'
  const formRef = useRef<HTMLFormElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const previousState = useRef(editState)

  // Edit lands on the first claim; Save, Discard and Escape land back on the Edit button.
  useEffect(() => {
    const was = previousState.current
    previousState.current = editState
    if (editState === 'editing' && was !== 'editing')
      formRef.current?.querySelector('textarea')?.focus()
    else if (was === 'editing' && editState !== 'editing') toggleRef.current?.focus()
  }, [editState])

  // A refused Save lands on the first empty claim, which says why.
  const refusals = edit?.refusals ?? 0
  useEffect(() => {
    if (refusals > 0)
      formRef.current?.querySelector<HTMLTextAreaElement>('textarea[aria-invalid]')?.focus()
  }, [refusals])

  const paperTone = decided
    ? decisionTone[decided].paper
    : editState && editState !== 'unedited'
      ? editTone[editState].paper
      : null
  const showDisclaimer = editState === 'edited' || (decided !== null && claims.some(isEdited))

  const rows = (
    // An open source covers the panel column of this list, so the list keeps room for its text.
    // From `lg` that room is what is left of the viewport, so opening a source never scrolls.
    <ol
      aria-label="AI claims"
      className={cn(
        'relative',
        openSource &&
          'md:min-h-[max(34rem,calc(100dvh-13rem))] lg:min-h-[calc(100dvh-var(--page-top)-14rem)]',
      )}
    >
      {claims.map((claim, index) => (
        <ClaimRow
          key={claim.id}
          claim={claim}
          number={index + 1}
          first={index === 0}
          clearActions={actions != null && index === claims.length - 1}
          referenceById={referenceById}
          active={active}
          open={
            openSource?.claimId === claim.id
              ? { referenceId: openSource.referenceId, request: openSource }
              : null
          }
          anyOpen={openSource !== null}
          onActiveChange={onActiveChange}
          onToggleSource={(referenceId) => onToggleSource(claim, referenceId)}
          onCloseSource={onCloseSource}
          sourceNav={(card) => (
            <SourceNav
              claims={claims}
              referenceById={referenceById}
              active={active}
              open={openSource ?? { claimId: claim.id }}
              onActiveChange={onActiveChange}
              onToggleSource={onToggleSource}
              openCard={card}
            />
          )}
          field={
            editing && edit
              ? {
                  total: claims.length,
                  empty: edit.emptyIds.has(claim.id),
                  onChange: (text) => edit.onTextChange(claim.id, text),
                  onEscape: edit.onDiscard,
                }
              : undefined
          }
        />
      ))}
    </ol>
  )

  let body: ReactNode = rows
  if (editing && edit)
    body = (
      <form
        ref={formRef}
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          edit.onSave()
        }}
      >
        <fieldset className="min-w-0">
          <legend className="sr-only">Claim wording</legend>
          {rows}
        </fieldset>
      </form>
    )

  return (
    // `--sources-w` is the Sources panel's width; rows, paper and reader all read it.
    <div className="relative isolate [--sources-w:22rem] lg:[--actions-h:3.75rem] lg:[--sources-w:42rem]">
      {/* The paper: behind the claim column only (from `md`), never behind the panel. */}
      <div
        aria-hidden="true"
        className={cn(
          'absolute inset-0 -z-10 rounded-lg border-2 border-transparent bg-surface-container-low shadow-elevation-1 md:right-[calc(var(--sources-w)+1.5rem)]',
          'transition-colors duration-(--md-sys-motion-duration-short4) ease-standard',
          paperTone,
        )}
      />
      {/* Top row: over the claims, the caveat and the corner (decision mark or edit controls);
          over the panel, its name and the badge key. Stacks when narrow. */}
      <div className="grid gap-y-2 px-4 pt-4 pb-3 sm:px-6 md:grid-cols-[minmax(0,1fr)_var(--sources-w)] md:gap-x-6 md:px-0 md:pt-1.5 md:pb-2 lg:pt-1 lg:pb-1">
        <div className="flex flex-wrap items-start justify-end gap-x-3 gap-y-2 border-b border-outline-variant pb-3 md:mx-4 md:pb-1.5 lg:mx-5">
          {header ? <div className="min-w-0 flex-1 basis-64">{header}</div> : null}
          {decided ? <DecisionMark status={decided} /> : null}
          {edit ? (
            <ClaimEditBar
              state={edit.state}
              toggleRef={toggleRef}
              onEdit={edit.onEdit}
              onSave={edit.onSave}
              onDiscard={edit.onDiscard}
            />
          ) : null}
        </div>
        {sourcesHeader ? (
          <div className="flex items-end justify-end gap-3 md:justify-between md:self-end">
            {/* A visual label only: each claim's sources are a list named for the claim. */}
            <p aria-hidden="true" className="type-title-medium text-on-surface max-md:hidden">
              Sources
            </p>
            {sourcesHeader}
          </div>
        ) : null}
      </div>
      {/* Above the claims, so it is read before any claim. */}
      {showDisclaimer ? (
        <EditedDisclaimer className="mt-3 mb-2 md:mr-[calc(var(--sources-w)+1.5rem)]" />
      ) : null}
      {body}
      {/* Static on short screens (landscape phones, high zoom) so it never fills the viewport. */}
      {actions ? (
        <div className="sticky bottom-0 z-10 rounded-b-lg border-t border-outline-variant bg-surface-container px-4 py-3 shadow-elevation-2 sm:px-6 md:mr-[calc(var(--sources-w)+1.5rem)] lg:-mt-(--actions-h) lg:flex lg:min-h-(--actions-h) lg:flex-col lg:justify-center lg:py-2 [@media(max-height:500px)]:static">
          {actions}
        </div>
      ) : null}
    </div>
  )
}
