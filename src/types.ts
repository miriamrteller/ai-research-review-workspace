/**
 * Plan for the review-workspace Zod schemas. These are the shapes to parse,
 * not the schemas yet. When a schema is written, infer the type from it
 * (`z.infer<typeof ClaimSchema>`) and delete the hand-written alias.
 *
 * Strings are non-empty (`z.string().min(1)`) unless the field is optional.
 * Brand `id` and `referenceId` (`z.string().min(1).brand(…)`) so a claim id
 * cannot be passed where a reference id belongs. Use `z.strictObject` so an
 * unknown key fails parsing. Members of a union are stable identifiers;
 * screen labels live in the UI.
 *
 * Document status is the review workflow only. Loading and error belong to
 * TanStack Query. A claim is edited when `text` differs from `originalText`.
 * A source the reviewer cannot open is `availability: 'unavailable'` on that
 * reference. See ADR 001 and ADR 002.
 *
 * Refinements to add on the document schema, since the types cannot say them:
 * claim ids are unique, reference ids are unique, a claim cites each
 * reference at most once, every `referenceId` exists in `references`, and
 * `claims` and `evidence` are non-empty.
 */

export type DocumentStatus = 'review' | 'pending-approval' | 'approved' | 'rejected'

export type ReferenceCheck = {
  name: 'reference-check'
  value: 'verified' | 'unresolved' | 'retracted'
}

export type ClaimSupport = {
  name: 'claim-support'
  value: 'supported' | 'partial' | 'unsupported'
}

export type Stance = {
  name: 'stance'
  value: 'supporting' | 'contrasting' | 'mentioning'
}

export type StudyDesign =
  'meta-analysis' | 'rct' | 'observational' | 'review' | 'guideline' | 'preprint'

/** `publishedOn` is a calendar date, `YYYY-MM-DD` (`z.iso.date()`). */
export type DatedSourceType = {
  name: 'dated-source'
  value: StudyDesign
  publishedOn: string
  venue: string
}

/**
 * Certainty of one reference. Zod: `z.discriminatedUnion('value', …)`.
 * A lowered grade carries the reason.
 */
export type Grade =
  | { name: 'grade'; value: 'high' }
  | {
      name: 'grade'
      value: 'moderate' | 'low' | 'very-low'
      reasonLowered: string
    }

/** Every trust badge. Zod: `z.discriminatedUnion('name', …)`. */
export type Signal = ReferenceCheck | ClaimSupport | Stance | DatedSourceType | Grade

/** Quoted passage a claim uses from one reference. */
export type Evidence = {
  excerpt: string
}

/**
 * One citable work, stored once and shared by every claim that cites it.
 * Zod: `z.discriminatedUnion('availability', …)`. `url` is `z.url()`.
 */
export type Reference =
  | {
      id: string
      title: string
      availability: 'available'
      url: string
      fullText: string
      verification: ReferenceCheck
      datedSource: DatedSourceType
      grade: Grade
    }
  | {
      id: string
      title: string
      availability: 'unavailable'
      verification: ReferenceCheck
      datedSource: DatedSourceType
      grade: Grade
    }

/**
 * A claim's link to a reference. Support and stance describe `originalText`;
 * after an edit the UI treats them as not yet re-checked.
 */
export type ClaimSource = {
  referenceId: string
  evidence: Evidence[]
  support: ClaimSupport
  stance: Stance
}

export type Claim = {
  id: string
  /** Wording the sources were checked against. */
  originalText: string
  /** Current wording. The review screen edits a local copy; approve sends this field. */
  text: string
  sources: ClaimSource[]
}

/**
 * `approvedAt` is an ISO-8601 datetime (`z.iso.datetime()`).
 * Zod: `z.discriminatedUnion('status', …)`.
 */
export type ReviewDocument =
  | {
      id: string
      status: 'review' | 'pending-approval' | 'rejected'
      claims: Claim[]
      references: Reference[]
    }
  | {
      id: string
      status: 'approved'
      approvedBy: string
      approvedAt: string
      claims: Claim[]
      references: Reference[]
    }
