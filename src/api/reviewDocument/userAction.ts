// userAction.ts — who did something and when. Every user action carries one (approve, revise,
// edit), and the screen shows it.
import { z } from 'zod'
import { text } from './ids'

/** Every user action records who did it and when (ISO timestamp). */
export const UserAction = z.strictObject({ by: text, at: z.iso.datetime() })

export type UserAction = z.infer<typeof UserAction>
