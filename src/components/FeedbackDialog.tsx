import { Dialog } from '@base-ui/react/dialog'
import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { Select } from '@base-ui/react/select'
import { Check, ChevronDown, MessageSquare } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import type { FeedbackEase, FeedbackTopic } from '../api/feedback/schema'
import { Button } from './Button'
import { buttonClass } from './button-styles'
import { TextAreaField } from './TextField'

/**
 * The extended "Feedback" FAB and the dialog it opens. Presentational: the draft lives
 * inside the open dialog and dies with it; sending is the container's job.
 * Focus trap, Escape and focus return to the trigger come from Base UI.
 */

export type FeedbackValues = { ease?: FeedbackEase; topic?: FeedbackTopic; comment?: string }

export interface FeedbackDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSend: (values: FeedbackValues) => void
  isSending: boolean
  /** A sentence from describeError, or null when the last send did not fail. */
  error: string | null
}

const EASE_OPTIONS: { value: FeedbackEase; label: string }[] = [
  { value: 1, label: 'Very hard' },
  { value: 2, label: 'Hard' },
  { value: 3, label: 'OK' },
  { value: 4, label: 'Easy' },
  { value: 5, label: 'Very easy' },
]

const TOPIC_OPTIONS: { value: FeedbackTopic; label: string }[] = [
  { value: 'sources', label: 'Sources and badges' },
  { value: 'editing', label: 'Editing' },
  { value: 'approving', label: 'Approving' },
  { value: 'layout', label: 'Layout and reading' },
  { value: 'other', label: 'Something else' },
]

/**
 * M3 extended FAB in surface tones: Approve is the screen's primary action, so this
 * one stays low emphasis. Icon plus a word, never icon-only.
 */
const fab =
  'inline-flex min-h-14 items-center lg:min-h-10 gap-3 rounded-lg bg-surface-container-high px-4 ' +
  'type-label-large text-primary shadow-elevation-3 hover:bg-surface-container-highest ' +
  'transition-colors duration-(--md-sys-motion-duration-short4) ease-standard'

const popup =
  'z-40 min-w-48 rounded-xs bg-surface-container py-2 text-on-surface shadow-elevation-2 outline-none'
const item =
  'flex min-h-12 cursor-default items-center gap-3 px-3 type-label-large ' +
  'data-highlighted:bg-on-surface/8 data-highlighted:outline-none'

export function FeedbackDialog({
  open,
  onOpenChange,
  onSend,
  isSending,
  error,
}: FeedbackDialogProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Trigger className={fab}>
        <MessageSquare aria-hidden="true" className="size-5" />
        Feedback
      </Dialog.Trigger>
      <Dialog.Portal>
        {/* Above the fixed FAB (z-10), so the scrim covers it like the rest of the page. */}
        <Dialog.Backdrop className="fixed inset-0 z-30 bg-scrim/32" />
        <Dialog.Popup
          className={
            'fixed top-1/2 left-1/2 z-30 max-h-[90vh] w-[min(90vw,32rem)] -translate-x-1/2 -translate-y-1/2 ' +
            'overflow-y-auto rounded-xl bg-surface-container-high p-6 text-on-surface shadow-elevation-3 outline-none'
          }
        >
          <Dialog.Title className="type-headline-small mb-2">
            Feedback on this workspace
          </Dialog.Title>
          <Dialog.Description className="type-body-medium mb-6 text-on-surface-variant">
            This goes to the team that builds the workspace. It does not change your review.
          </Dialog.Description>
          <FeedbackForm onSend={onSend} isSending={isSending} error={error} />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

type FeedbackFormProps = Pick<FeedbackDialogProps, 'onSend' | 'isSending' | 'error'>

function FeedbackForm({ onSend, isSending, error }: FeedbackFormProps) {
  const [ease, setEase] = useState<FeedbackEase>()
  const [topic, setTopic] = useState<FeedbackTopic>()
  const [comment, setComment] = useState('')
  const [showEmpty, setShowEmpty] = useState(false)

  const values: FeedbackValues = {
    ease,
    topic,
    comment: comment.trim() === '' ? undefined : comment.trim(),
  }
  const isEmpty = ease === undefined && topic === undefined && values.comment === undefined

  function submit(event: FormEvent) {
    event.preventDefault()
    if (isSending) return
    if (isEmpty) {
      setShowEmpty(true)
      return
    }
    onSend(values)
  }

  return (
    <form onSubmit={submit} aria-busy={isSending} noValidate className="grid gap-6">
      <div className="grid gap-2">
        <span id="feedback-ease-label" className="type-label-large text-on-surface-variant">
          How easy was this review?
        </span>
        <RadioGroup
          aria-labelledby="feedback-ease-label"
          value={ease ?? null}
          onValueChange={(value) => {
            setEase(value as FeedbackEase)
            setShowEmpty(false)
          }}
          className="flex flex-wrap gap-x-4 gap-y-2"
        >
          {EASE_OPTIONS.map(({ value, label }) => (
            <span key={value} className="inline-flex min-h-10 items-center gap-2">
              <Radio.Root
                value={value}
                aria-labelledby={`feedback-ease-${value}`}
                className={
                  'flex size-5 items-center justify-center rounded-full border-2 border-on-surface-variant ' +
                  'data-checked:border-primary'
                }
              >
                <Radio.Indicator className="size-2.5 rounded-full bg-primary data-unchecked:hidden" />
              </Radio.Root>
              <span id={`feedback-ease-${value}`} className="type-body-medium">
                {label}
              </span>
            </span>
          ))}
        </RadioGroup>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <span id="feedback-topic-label" className="type-label-large text-on-surface-variant">
          Topic
        </span>
        <Select.Root
          items={TOPIC_OPTIONS}
          value={topic ?? null}
          onValueChange={(value) => {
            setTopic(value ?? undefined)
            setShowEmpty(false)
          }}
        >
          <Select.Trigger
            aria-labelledby="feedback-topic-label"
            className={buttonClass('outlined', 'min-w-56')}
          >
            <Select.Value placeholder="Choose a topic" />
            <Select.Icon>
              <ChevronDown aria-hidden="true" className="size-4" />
            </Select.Icon>
          </Select.Trigger>
          <Select.Portal>
            <Select.Positioner sideOffset={8}>
              <Select.Popup className={popup}>
                {TOPIC_OPTIONS.map(({ value, label }) => (
                  <Select.Item key={value} value={value} className={item}>
                    <Select.ItemIndicator className="size-4">
                      <Check aria-hidden="true" className="size-4" />
                    </Select.ItemIndicator>
                    <Select.ItemText>{label}</Select.ItemText>
                  </Select.Item>
                ))}
              </Select.Popup>
            </Select.Positioner>
          </Select.Portal>
        </Select.Root>
      </div>

      <TextAreaField
        id="feedback-comment"
        label="What was difficult or missing?"
        supportingText="Up to 1,000 characters"
        maxLength={1000}
        rows={4}
        value={comment}
        onChange={(event) => {
          setComment(event.target.value)
          setShowEmpty(false)
        }}
      />

      {showEmpty ? (
        <p id="feedback-empty" role="alert" className="type-body-medium text-error">
          Add a rating, a topic or a comment.
        </p>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-sm bg-error-container px-4 py-2 text-on-error-container"
        >
          <span className="type-body-medium">Feedback not sent: {error}</span>
          <Button
            variant="text"
            onClick={() => onSend(values)}
            className="min-h-8 px-3 text-on-error-container"
          >
            Try again
          </Button>
        </div>
      ) : null}

      <div className="flex justify-end gap-2">
        <Dialog.Close className={buttonClass('text')}>Cancel</Dialog.Close>
        <Button
          type="submit"
          aria-disabled={isSending}
          aria-describedby={showEmpty ? 'feedback-empty' : undefined}
        >
          {isSending ? 'Sending…' : 'Send feedback'}
        </Button>
      </div>
    </form>
  )
}
