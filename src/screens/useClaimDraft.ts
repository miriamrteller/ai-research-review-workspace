// useClaimDraft — the review screen's edit draft (ADR 002). Local state only: nothing reaches
// the server before Approve. Edit opens a form over every claim, Save keeps the changes on the
// page with the time they were saved, Discard or Escape drops the open form. No undo, no
// versions. Leaving the page with unsaved or unapproved edits asks first.
import { useEffect, useMemo, useState } from 'react'
import type { ApproveInput, Claim, ClaimId } from '../api/reviewDocument'
import type { EditState } from '../components/review/editState'

type SavedEdit = { text: string; at: string }

/** Who the screen calls the person editing; the server records the signed-in reviewer. */
const YOU = 'you'

const noIds: ReadonlySet<ClaimId> = new Set()

export function useClaimDraft(claims: readonly Claim[], inReview: boolean) {
  const [saved, setSaved] = useState<ReadonlyMap<ClaimId, SavedEdit>>(new Map())
  const [form, setForm] = useState<ReadonlyMap<ClaimId, string> | null>(null)
  const [refusals, setRefusals] = useState(0)

  const savedText = (claim: Claim) => saved.get(claim.id)?.text ?? claim.text
  const formText = (claim: Claim) => form?.get(claim.id) ?? savedText(claim)

  const editState: EditState = form ? 'editing' : saved.size > 0 ? 'edited' : 'unedited'
  const formDirty = form !== null && claims.some((c) => formText(c) !== savedText(c))
  const unapproved = inReview && (formDirty || saved.size > 0)

  // Empty claims are only flagged after a Save was refused, and clear as soon as they have text.
  const emptyIds =
    form && refusals > 0
      ? new Set(claims.filter((c) => !formText(c).trim()).map((c) => c.id))
      : noIds

  /** The claims as the reviewer sees them: open form text, else saved edits, else the server's. */
  const shownClaims = useMemo(
    () =>
      claims.map((claim): Claim => {
        if (form) return { ...claim, text: form.get(claim.id) ?? claim.text }
        const edit = saved.get(claim.id)
        return edit ? { ...claim, text: edit.text, edit: { by: YOU, at: edit.at } } : claim
      }),
    [claims, form, saved],
  )

  useEffect(() => {
    if (!unapproved) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [unapproved])

  const edit = () => {
    setForm(new Map(claims.map((c) => [c.id, savedText(c)])))
    setRefusals(0)
  }

  const discard = () => {
    setForm(null)
    setRefusals(0)
  }

  const save = () => {
    if (!form) return
    if (claims.some((c) => !formText(c).trim())) {
      setRefusals((n) => n + 1)
      return
    }
    const at = new Date().toISOString()
    const next = new Map<ClaimId, SavedEdit>()
    for (const claim of claims) {
      const text = formText(claim).trim()
      if (text === claim.originalText) continue // back to the checked wording: not edited
      const before = saved.get(claim.id)
      next.set(claim.id, before?.text === text ? before : { text, at })
    }
    setSaved(next)
    setForm(null)
    setRefusals(0)
  }

  const changeText = (id: ClaimId, text: string) =>
    setForm((current) => (current ? new Map(current).set(id, text) : current))

  /** The approve request: every claim's wording, with when each edit was saved. */
  const approveInput = (note?: string): ApproveInput => ({
    ...(note ? { note } : {}),
    claims: claims.map(({ id, text }) => {
      const edit = saved.get(id)
      return edit ? { id, text: edit.text, editedAt: edit.at } : { id, text }
    }),
  })

  return {
    shownClaims,
    editState,
    editedCount: saved.size,
    emptyIds,
    refusals,
    edit,
    save,
    discard,
    changeText,
    approveInput,
    clear: () => setSaved(new Map()),
  }
}
