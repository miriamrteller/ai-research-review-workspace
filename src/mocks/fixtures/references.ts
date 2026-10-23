// src/mocks/fixtures/references.ts
// All references are fictional internal documents.
export const referencesFixture = [
  {
    id: 'SRC-01',
    title: 'Quarterly Data Quality Review',
    availability: 'available',
    url: 'https://intranet.example.com/reviews/quarterly-data-quality',
    fullText:
      'Summary. This quarter the data office logged every reported data-quality issue across shared datasets. Reports came from dataset owners, analysts and the support desk, and each was classified by its root cause and by the impact it had on downstream work. Incomplete mandatory fields accounted for 42% of recorded data-quality issues. Format mismatches and duplicate records made up most of the remainder. A small number of issues had no identifiable cause and were closed without action. Impact. Delayed analysis handover was the most common reported impact. Analysts described waiting for corrected extracts, re-running pipelines after late fixes, and in some cases publishing figures with a caveat. Rework was the second most common impact, and three teams reported that a report was withdrawn after a duplicate was found. Where the issues came from. Incomplete fields clustered in datasets that are entered by hand or imported from spreadsheets. Format mismatches were concentrated in date and currency columns shared between regions. Duplicates arose when the same records were loaded through more than one route. Next steps: the review proposes tracking field completeness per dataset from next quarter, publishing the completeness figure alongside each dataset in the catalogue, and asking owners of the five worst datasets for a remediation plan. The review does not assess whether validation at handover would have prevented these issues; that question is left for a later study. Method. Each report was read by two members of the data office, who agreed a root cause and an impact category before it was logged. Reports that described the same issue on the same dataset were merged, and the earliest report date was kept. Issues raised in chat but never reported through the form were not counted, so the totals are likely to understate the true number of issues. By source. Dataset owners raised a little under half of the reports, analysts raised most of the rest, and the support desk raised a small share, mostly about access rather than quality. Analysts were more likely to report issues found during analysis than at the point of receiving the data, which suggests that many issues are noticed late. By dataset. A small number of widely used datasets accounted for a large share of the reports. These datasets have many contributing teams, and in several of them the mandatory fields are filled in by a different team from the one that publishes the dataset. Limitations. The figures cover one quarter only and depend on people choosing to report. The classification of root causes involved judgement, and some reports named more than one cause; in those cases only the main cause was recorded. Next steps. The data office will repeat the review next quarter with the same categories, so the figures can be compared, and will publish the list of datasets with the most reports to their owners.',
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
      'What happened. Over the last two quarters, teams published datasets under team-specific names, often with the same underlying data appearing under two or three names. Inconsistent dataset naming caused repeated discovery and reconciliation work. Analysts reported searching several catalogues for the same data, comparing near-identical tables to decide which was current, and asking in chat channels which copy to trust. Two incidents in the period were traced to a report built on a stale copy. What went well. Teams that had adopted a prefix for their domain were easier to find, and the catalogue search worked when names were consistent. Recommendation. The review recommends a shared naming convention and named dataset owners. The convention should fix the order of domain, subject and grain in a name, and every published dataset should list one accountable owner and a review date. Open questions. Impact was not measured in this retrospective. The group did not estimate how much time the duplicated discovery work costs, and did not test whether a naming convention alone would have prevented the two incidents, since both also involved a missing owner. A follow-up is proposed to measure discovery time before and after the convention is adopted. Background. Before the retrospective, each team chose its own names, usually based on the source system or the project that first needed the data. Catalogue entries were optional, and many datasets had no description or no named contact. What we heard. In interviews, analysts said the hardest part of starting a new piece of work was finding out which of several similar tables was the right one. Several said they kept a private list of the names they trusted, and new starters said they relied on asking colleagues. Options considered. The group discussed three options: a shared prefix by domain, a full naming convention with owners, and leaving names as they are but making catalogue entries mandatory. The full convention was preferred because it also answers the question of who to ask. Limitations. The retrospective is based on interviews and incident notes, not on measured discovery time. The teams that took part volunteered, and they may not be typical of all teams that publish datasets. Actions. Each domain lead will draft names for their existing datasets, and the analytics guild will review the drafts before any dataset is renamed. Renamed datasets will keep their old name as an alias for one quarter.',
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
