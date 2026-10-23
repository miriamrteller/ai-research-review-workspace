// ActionByline — "by Reviewer on 22 Oct 2026, 18:30" for any recorded user action, with the
// machine-readable timestamp on the date. Shared by the status line and edited claims.
import type { UserAction } from '../../api/reviewDocument'

const dateTime = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })

export function ActionByline({ action }: { action: UserAction }) {
  return (
    <>
      by {action.by} on <time dateTime={action.at}>{dateTime.format(new Date(action.at))}</time>
    </>
  )
}
