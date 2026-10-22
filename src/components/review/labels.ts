// labels.ts — screen copy for the schema's stable identifiers. The schema says what a value
// is; this file says how the reviewer reads it. Nothing here is duplicated data.
import type {
  ClaimSupport,
  Grade,
  ReferenceCheck,
  Stance,
  StudyDesign,
} from '../../api/reviewDocument'

export const referenceCheckLabel: Record<ReferenceCheck['value'], string> = {
  verified: 'Verified',
  unresolved: 'Unresolved',
  retracted: 'Retracted',
}

export const claimSupportLabel: Record<ClaimSupport['value'], string> = {
  supported: 'Supported',
  partial: 'Partial',
  unsupported: 'Unsupported',
}

export const stanceLabel: Record<Stance['value'], string> = {
  supporting: 'Supporting',
  contrasting: 'Contrasting',
  mentioning: 'Mentioning',
}

export const gradeLabel: Record<Grade['value'], string> = {
  high: 'High certainty',
  moderate: 'Moderate certainty',
  low: 'Low certainty',
  'very-low': 'Very low certainty',
}

export const studyDesignLabel: Record<StudyDesign, string> = {
  'meta-analysis': 'Meta-analysis',
  rct: 'RCT',
  observational: 'Observational',
  review: 'Review',
  guideline: 'Guideline',
  preprint: 'Preprint',
  'internal-review': 'Internal review',
  checklist: 'Checklist',
}

/** `publishedOn` is an ISO calendar date, so the year is its first four characters. */
export const publishedYear = (publishedOn: string) => publishedOn.slice(0, 4)
