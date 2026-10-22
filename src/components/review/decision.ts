// decision.ts — label and tone per decided document status, shared by the paper and the mark.
import type { DocumentStatus } from '../../api/reviewDocument'

export type DecidedStatus = Exclude<DocumentStatus, 'review'>

export const decisionLabel: Record<DecidedStatus, string> = {
  approved: 'Approved',
  'revision-needed': 'Revision needed',
}

/** Paper (outline and tint) and mark classes per decided status. */
export const decisionTone: Record<DecidedStatus, { paper: string; mark: string }> = {
  approved: {
    paper: 'border-approved bg-approved-container/40',
    mark: 'bg-approved text-on-approved',
  },
  'revision-needed': {
    paper: 'border-caution bg-caution-container/40',
    mark: 'bg-caution text-on-caution',
  },
}
