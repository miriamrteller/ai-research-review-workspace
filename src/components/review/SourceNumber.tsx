// SourceNumber — a source's number in the Sources panel, shown on its panel bar and on every
// chip that cites it, so the reviewer matches the two at a glance. Read as "Source n:".
export function SourceNumber({ number }: { number: number }) {
  return (
    <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary-container type-label-large text-on-secondary-container">
      <span className="sr-only">Source {number}:</span>
      <span aria-hidden="true">{number}</span>
    </span>
  )
}
