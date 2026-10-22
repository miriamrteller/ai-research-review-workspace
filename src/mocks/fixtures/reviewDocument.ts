// src/mocks/fixtures/reviewDocument.ts
import { ReviewDocument } from '../../api/reviewDocument'
import { referencesFixture } from './references'

const claim1 =
  'Incomplete mandatory fields are the largest recorded cause of data-quality issues, and they most often delay analysis handover.'
const claim2 =
  'Adopting a shared dataset naming convention with named owners would remove repeated discovery and reconciliation work.'
const claim3 =
  'Running validation checks before analytical handover reduces avoidable rework and makes readiness expectations clear.'

export const reviewDocumentFixture = ReviewDocument.parse({
  id: 'doc-01',
  status: 'review',
  question:
    'Summarise the recurring data-quality issues reported this quarter and suggest next steps.',
  caveat:
    'The recommendations are based on three internal review documents. Confirm that they apply to the specific dataset and workflow before acting.',
  claims: [
    {
      id: 'claim-01',
      originalText: claim1,
      text: claim1,
      certainty: { name: 'grade', value: 'high' },
      sources: [
        {
          referenceId: 'SRC-01',
          evidence: [
            {
              excerpt:
                'Incomplete mandatory fields accounted for 42% of recorded data-quality issues.',
              phrase: 'largest recorded cause of data-quality issues',
            },
            {
              excerpt: 'Delayed analysis handover was the most common reported impact.',
              phrase: 'most often delay analysis handover',
            },
          ],
          support: { name: 'claim-support', value: 'supported' },
          stance: { name: 'stance', value: 'supporting' },
        },
      ],
    },
    {
      id: 'claim-02',
      originalText: claim2,
      text: claim2,
      certainty: {
        name: 'grade',
        value: 'low',
        reasonLowered:
          'A recommendation from one retrospective that only partly supports the claim; the effect was not measured.',
      },
      sources: [
        {
          referenceId: 'SRC-02',
          evidence: [
            {
              excerpt:
                'Inconsistent dataset naming caused repeated discovery and reconciliation work.',
              phrase: 'repeated discovery and reconciliation work',
            },
            {
              excerpt: 'The review recommends a shared naming convention and named dataset owners.',
              phrase: 'shared dataset naming convention with named owners',
            },
          ],
          // "remove" overstates the source, which only recommends it.
          support: { name: 'claim-support', value: 'partial' },
          stance: { name: 'stance', value: 'supporting' },
        },
      ],
    },
    {
      id: 'claim-03',
      originalText: claim3,
      text: claim3,
      certainty: {
        name: 'grade',
        value: 'moderate',
        reasonLowered:
          'Checklist guidance without outcome data, and the checklist could not be opened to confirm the quote.',
      },
      sources: [
        {
          referenceId: 'SRC-03',
          evidence: [
            {
              excerpt:
                'Validation checks before analytical handover reduce avoidable rework and clarify readiness expectations.',
              phrase: 'reduces avoidable rework and makes readiness expectations clear',
            },
          ],
          support: { name: 'claim-support', value: 'supported' },
          stance: { name: 'stance', value: 'supporting' },
        },
        {
          referenceId: 'SRC-01',
          evidence: [
            {
              excerpt: 'Delayed analysis handover was the most common reported impact.',
              phrase: 'analytical handover',
            },
          ],
          // Shows handover is a problem, not that validation fixes it. The only lowest value in
          // the fixtures, next to a top value of another signal (the reference is verified).
          support: { name: 'claim-support', value: 'unsupported' },
          stance: { name: 'stance', value: 'mentioning' },
        },
      ],
    },
  ],
  references: referencesFixture,
})
