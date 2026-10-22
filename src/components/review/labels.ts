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

// One-line meanings for the badge key. Keyed by value, so adding a value to the schema
// makes the compiler ask for its meaning here.
export const referenceCheckMeaning: Record<ReferenceCheck['value'], string> = {
  verified: 'The source was found and is current.',
  unresolved: 'The source could not be found or confirmed.',
  retracted: 'The source was withdrawn by its publisher.',
}

export const claimSupportMeaning: Record<ClaimSupport['value'], string> = {
  supported: 'The cited passage backs the claim.',
  partial: 'The passage backs only part of the claim.',
  unsupported: 'The passage does not back the claim.',
}

export const stanceMeaning: Record<Stance['value'], string> = {
  supporting: 'The source agrees with the claim.',
  contrasting: 'The source disagrees with the claim.',
  mentioning: 'The source mentions the topic without taking a side.',
}

export const gradeMeaning: Record<Grade['value'], string> = {
  high: 'Further evidence is very unlikely to change the claim.',
  moderate: 'Further evidence may change the claim.',
  low: 'Further evidence is likely to change the claim.',
  'very-low': 'The claim is very uncertain.',
}
