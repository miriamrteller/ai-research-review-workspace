// src/mocks/fixtures/references.ts
// All references are fictional internal documents.
export const referencesFixture = [
  {
    id: 'SRC-01',
    title: 'Quarterly Data Quality Review',
    availability: 'available',
    url: 'https://intranet.example.com/reviews/quarterly-data-quality',
    fullText:
      'Summary. This quarter the data office logged every reported data-quality issue across shared datasets. Incomplete mandatory fields accounted for 42% of recorded data-quality issues. Format mismatches and duplicate records made up most of the remainder. Delayed analysis handover was the most common reported impact. Next steps: the review proposes tracking field completeness per dataset from next quarter.',
    verification: { name: 'reference-check', value: 'verified' },
    datedSource: {
      name: 'dated-source',
      value: 'internal-review',
      publishedOn: '2026-07-15',
      venue: 'Data Office (fictional)',
    },
  },
  {
    id: 'SRC-02',
    title: 'Dataset Naming Retrospective',
    availability: 'available',
    url: 'https://intranet.example.com/retros/dataset-naming',
    fullText:
      'What happened. Teams published datasets under team-specific names. Inconsistent dataset naming caused repeated discovery and reconciliation work. Analysts reported searching several catalogues for the same data. Recommendation. The review recommends a shared naming convention and named dataset owners. Impact was not measured in this retrospective.',
    verification: { name: 'reference-check', value: 'verified' },
    datedSource: {
      name: 'dated-source',
      value: 'internal-review',
      publishedOn: '2026-05-02',
      venue: 'Analytics Guild (fictional)',
    },
  },
  {
    // Cannot be opened, so the card shows as a warning.
    id: 'SRC-03',
    title: 'Data Sharing Readiness Checklist',
    availability: 'unavailable',
    verification: { name: 'reference-check', value: 'unresolved' },
    datedSource: {
      name: 'dated-source',
      value: 'checklist',
      publishedOn: '2026-03-20',
      venue: 'Data Governance Board (fictional)',
    },
  },
]
