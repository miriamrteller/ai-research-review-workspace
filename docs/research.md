# Research notes

The two questions I researched before building, what I found and what I decided. My own questions and decisions are quoted word for word. The findings were gathered with an AI research assistant (Claude) and checked against the sources listed at the end. Anything that could not be checked is marked as such.

- **A.** How to show how certain a source is in AI research, and the best practices for it. Decided in [ADR 001](adr/001-ADR-Sources.md).
- **B.** How to keep sources attached to text that the reviewer can edit. Decided in [ADR 002](adr/002-ADR-Edits.md).

The wider set of questions this brief raised, with the conclusion reached on each, is in
[research-questions.md](research-questions.md).

## A. Showing source certainty

### My questions and decisions

The goal:

> I see they key point of this task is to simplify the HITL workflow to verify that AI research making claims have true basis in reliable sources

> In addition, we need to display trust - certainty for each source - acc to the research done earlier. This may in fact be the most important part of this whole exersise: make sure the human user has the clearest information possible to make a decision in reliability of AI research sources

How the design developed:

> my first idea is to have a side panel to view full sources when hovering over a chip in the text

> Then I thought it would be better to see more of the source within the text, hover over would show a larger version, but then I was concerned whether the hover will be a problem for accessibility, let's check it.

> Now I have a clearer picture, there are 2 design pieces to design here: the inline source, and the side panel with the rest of the source

> So, the side panel should be an expandable list with each option displaying it's title, it's source link, and opening it will display a scrollable view of the whole doc, highlighting the relevant part of it, default opeining to that highlighted part

> what about if we have the review text in the center, the source info on the left in a margin, and a side panel with expandable list that expands on click and highlights the relevant line

> trust signals must be visible all the time without a click

> hovering over a source card in the margin or the expandable list (should we do both?) will also highlight the line on the page

> I'm going to start with the left margin cards since it's original

### Findings

1. **Aim for calibrated trust, not trust.** Design guidance from Google PAIR and Microsoft HAX agrees that the reviewer should know when to rely on a source and when to check it. The job of the interface is to make checking cheap enough that it actually happens.
2. **AI citations often fail.** In published audits, about 1 in 5 AI citations do not support the sentence they are attached to, and some are invented.
3. **"Confidence" means three separate things. Show them separately:**

   | Signal             | Question it answers                       | Values                                                | Comes from                                    |
   | ------------------ | ----------------------------------------- | ----------------------------------------------------- | --------------------------------------------- |
   | Reference check    | Does the source exist? Is it retracted?   | Verified · Unresolved · Retracted                     | DOI, Crossref and retraction-database lookups |
   | Claim support      | Does the passage say what the claim says? | Supported · Partial · Unsupported                     | Comparing the claim with the quoted passage   |
   | Evidence certainty | How strong is the evidence?               | GRADE: high · moderate · low · very low, with reasons | Study design and risk of bias (GRADE)         |

4. **Never show the model's own confidence.** LLM confidence is skewed high, usually stated as 80 to 100%.
5. **A failed reference check is a warning, not a lower score.**
6. **Use words, per claim, with reasons**, not percentages on prose.
7. **Also show source type, date and stance:** type (meta-analysis, RCT, preprint and so on), year, and whether the source agrees with, disagrees with or only mentions the claim (stance: Agrees, Disagrees, Neutral). Flag preprints.
8. **Hover alone is not accessible.** Touch screens can't hover, and keyboard users need focus or Enter (WCAG 2.1.1). Content that appears on hover must be dismissible, hoverable and persistent (WCAG 1.4.13). Important content belongs in a click-to-open "toggletip", not a tooltip.
9. **Highlights need extra text for screen readers.** Most screen readers don't announce `<mark>`, so the cited passage needs hidden "start/end of cited passage" text. A highlight must not rely on colour alone (WCAG 1.4.1).
10. **Margin cards and inline chips are a trade-off.** Margin cards show trust for every claim at a glance, but need a wide screen and a card order in the code that follows the claims. Inline chips work at any width, but hide trust until clicked.

### What I decided

Margin cards with the trust badges always visible, plus a side panel that opens at the highlighted passage, and no model confidence score. See [ADR 001](adr/001-ADR-Sources.md).

## B. Sources on editable text

### My questions and decisions

> what is the industry standard for UIs with editable area? I want a text which has sources marked on it, that a user can edit and save their edits and that will be the new text. it needs versions, with undo redo etc. And a submit button that persists. We also need ot persist the versions... how's the best approach to organise the state for this

> how do you attach a source if the wording has changed? how do you attach a source to a sentence that is dynamic? am i assuming that each line has a source and the lines-sources connection remains intact even if the user changes the wording? what if the user rearranges the lines? what is best to assume now for a 1 hour time window build?

> k we're rmoving undo-redo for this iteration, we need to add that to the cut list probably? the whole text is one block edit for all claims (olny2 or 3 at a time anyway)

> i guess programatically it should be separate inputs for each claim, but design-wise (and accessibility wise within it's rules) it needs to look like a single block, what do you suggest? I only want 1 edit/save button

> I'm also assuming there is only one page/tab of this, removing the need for the 409 fallback

> what if each claim is not directly mapped to a single line? what if it's a whole AI paragraph which uses 3 sources for it's overall claim? what is the best way to organise the state for this? should we reconsider the highlighing?

> what if 2 phrases use the same source

> i thnk for this assignment we'll miss out versioning altogether , jsut have the approve button - that would be the only way to persist

> we certainly would need a way to save edits without approving in a real application, is this the somehting to try put in?

> why can't the toggle be edit save without versioning?

### Findings

1. **Attach sources to claims, not to character positions.** If each claim is its own record (`{ id, text, sources }`), rewording changes only `text`, and the sources stay attached. Character offsets go wrong on the first keystroke before them.
2. **An edited claim can't be trusted automatically.** The sources were checked against the old wording, so an edited claim gets an "edited, sources not re-checked" badge.
3. **Reordering is safe; splitting, merging and adding are not.** A moved claim keeps its sources (key lists on the claim id). A new line has no sources, and merging needs a rule for which sources survive.
4. **Paragraph claims use the same record.** A claim is whatever text its sources were checked against. Word-level highlights need stored positions that only match the original wording, so highlight the whole paragraph once it's edited.
5. **A source shared by two phrases is one card**, with a quote per phrase. The reference itself (title, retracted or not) is stored once.
6. **Undo/redo and versions are different features.** Undo is fine-grained and lives in the browser. Versions are checkpoints saved on the server and never overwritten. Google Docs and Word keep them apart (not checked against their help pages).
7. **No editor library is needed for a list of claims.** Tiptap (built on ProseMirror) is the standard for free-form rich text with inline citation marks. Lexical and Slate are the alternatives, but both are still at version 0.x. Plain text boxes per claim are enough here.
8. **State:** server data goes through TanStack Query, and the draft is local React state. A global store (Zustand) isn't justified for one screen.
9. **One block, separate inputs.** Use one form with a textarea per claim, styled as one block. Each textarea is labelled "Claim n of N", and the focused claim shows a tint plus a 2px line. A 10% tint alone fails the 3:1 contrast that focus indicators need.
10. **Save vs approve.** A Save button that only keeps edits on the page is fine, as long as the page shows "Changes not approved yet" and warns before you leave.

### What I decided

Claim-level editing in one block with one Edit/Save button. Approve is the only write to the server, for one user in one tab. Undo/redo, versions, saving a draft and word-level highlights are cut. See [ADR 002](adr/002-ADR-Edits.md).

## Sources

**A. Certainty and trust**

- Google PAIR, [Explainability + Trust](https://pair.withgoogle.com/chapter/explainability-trust/)
- Microsoft HAX Toolkit, [Guideline 2 patterns](https://www.microsoft.com/en-us/haxtoolkit/library/example,pattern/4,13,17/65/56/)
- IBM, [Carbon for AI guidelines](https://carbondesignsystem.com/guidelines/carbon-for-ai/)
- GRADE Working Group, [AI-enabled GRADE (RTI summary)](https://www.rti.org/publication/ai-enabled-grade-how-the-grade-working-group-will-use-automation-)
- [Can LLMs express their uncertainty?](https://arxiv.org/pdf/2306.13063) (arXiv 2306.13063)
- PsyPost, [AI-generated citations fabricated or erroneous (JMIR study)](https://www.psypost.org/study-finds-nearly-two-thirds-of-ai-generated-citations-are-fabricated-or-contain-errors/)
- [DeepTRACE citation accuracy summary](https://authoritytech.io/blog/ai-citation-accuracy-hallucination-verification-2026) (vendor blog, not checked against the paper)
- HKUST Library, [Trust in AI: Scite, Elicit, Consensus](https://library.hkust.edu.hk/sc/trust-ai-lit-rev/)
- W3C, [Understanding 1.4.13 Content on Hover or Focus](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus)
- Inclusive Components, [Tooltips and toggletips](https://inclusive-components.design/tooltips-toggletips/)
- MDN, [the mark element](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/mark), and TPGI, [Making your mark more accessible](https://www.tpgi.com/short-note-on-making-your-mark-more-accessible/)

**B. Editable cited text**

- ProseMirror guide, [Documents](https://github.com/ProseMirror/website/blob/master/markdown/guide/doc.md) and [Transformations](https://github.com/ProseMirror/website/blob/master/markdown/guide/transform.md)
- [prosemirror-history](https://github.com/ProseMirror/prosemirror-history)
- Tiptap, [Undo/Redo extension](https://github.com/ueberdosis/tiptap-docs/blob/main/src/content/editor/extensions/functionality/undo-redo.mdx)
- [@lexical/mark](https://www.npmjs.com/package/@lexical/mark) and [@lexical/history](https://github.com/facebook/lexical/tree/main/packages/lexical-history)
- TanStack Query, [Optimistic updates](https://github.com/TanStack/query/blob/main/docs/framework/react/guides/optimistic-updates.md)
- [Yjs](https://github.com/yjs/yjs) (relative positions)

**Not verified.** Some official sites (w3.org, prosemirror.net, tiptap.dev, tanstack.com) were blocked from the research environment. The W3C pages above were seen only in search results, and the docs were read from their source repositories instead. The WCAG 2.1.1, 1.3.1 and 4.1.2 wording, the W3C Text Quote Selector, Base UI's hover behaviour on touch screens, and how Google Docs and Word handle undo and versions were not checked against primary sources.
