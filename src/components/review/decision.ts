// decision.ts — label, icon and tone per document status, shared by the question header, the
// claims paper and the corner mark, so one state always looks the same: grey clock for in
// review, green tick for approved, red lock for revision needed. The word is always shown
// beside the icon, so colour is never the only signal.
import { CircleCheck, Clock, Lock, type LucideIcon } from 'lucide-react'
import type { DocumentStatus } from '../../api/reviewDocument'

export type DecidedStatus = Exclude<DocumentStatus, 'review'>

export const statusLabel: Record<DocumentStatus, string> = {
  review: 'In review',
  approved: 'Approved',
  'revision-needed': 'Revision needed',
}

export const statusIcon: Record<DocumentStatus, LucideIcon> = {
  review: Clock,
  approved: CircleCheck,
  'revision-needed': Lock,
}

/** Question header: tinted fill, a bar on the leading edge and text that keeps contrast on it. */
export const statusHeaderTone: Record<DocumentStatus, string> = {
  review: 'border-outline bg-surface-container-highest text-on-surface-variant',
  approved: 'border-approved bg-approved-container text-on-approved-container',
  'revision-needed': 'border-error bg-error-container text-on-error-container',
}

/** Paper (outline and tint) and mark classes per decided status. */
export const decisionTone: Record<DecidedStatus, { paper: string; mark: string }> = {
  approved: {
    paper: 'border-approved bg-approved-container/40',
    mark: 'bg-approved text-on-approved',
  },
  'revision-needed': {
    paper: 'border-error bg-error-container/40',
    mark: 'bg-error text-on-error',
  },
}
