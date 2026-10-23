# Architecture for Workspace Flow

How a reviewer checks AI claims against their sources, corrects them and approves the document.
The decisions are in ADR 001 (source bars and trust signals) and ADR 002 (claim editing).

## Application architecture

```mermaid
flowchart TB
  subgraph UI["Review screen"]
    direction TB
    List["ClaimList<br/>claims · edited badges"]
    Cards["SourceGroup · SourceBar, beside each claim<br/>trust badges always visible"]
    Panel["SourceReader<br/>fills the panel · full text, passage highlighted"]
    Bar["Toolbar<br/>Edit/Save toggle · Approve"]
    Form["EditForm<br/>a textarea per claim · Discard"]
    Confirm["ConfirmDialog<br/>only if claims were edited"]
  end

  subgraph Local["Browser state (useState)"]
    direction TB
    Draft["claims draft"]
    Active["active claim · open source"]
  end

  subgraph Server["Server state (TanStack Query)"]
    direction TB
    Q["useDocument<br/>query"]
    M["useApproveDocument<br/>mutation"]
  end

  subgraph Net["Network boundary"]
    direction TB
    Req["request&lt;T&gt;()"]
    MSW["MSW handlers<br/>one in-memory document"]
  end

  Q -- "claims, references" --> Draft
  Draft --> List & Cards
  Cards -- "hover, focus, click" --> Active
  Active -- "highlight claim" --> List
  Active -- "open at passage" --> Panel
  Q -- "source texts" --> Panel
  Bar -- "Edit / Save" --> Form
  Form -- "typing" --> Draft
  Form -. "Discard" .-> Draft
  Bar -- "Approve" --> Confirm
  Confirm -- "claims" --> M
  M -. "approved document" .-> Q
  Q & M --> Req --> MSW
```

**Shows:** the review screen, what lives in browser state versus TanStack Query, and that Approve
is the only write to the server. Hovering or focusing a bar highlights its claim, and opening it
fills the Sources panel with the document at the cited passage.
**Leaves out:** theming, read retries and the test setup.

## Review workflow states

```mermaid
stateDiagram-v2
  [*] --> Loading
  Loading --> Reviewing: document loaded
  Loading --> LoadError: request failed
  LoadError --> Loading: Retry

  state Reviewing {
    [*] --> Scanning
    Scanning --> SourceOpen: pick a card (click or Enter)
    SourceOpen --> SourceOpen: pick another card
    SourceOpen --> Scanning: close panel
  }

  Reviewing --> Editing: Edit
  Editing --> Editing: type in a claim box
  Editing --> Reviewing: Save, edits kept on the page
  Editing --> Reviewing: Discard or Escape, edits dropped
  Reviewing --> Confirming: Approve, some claims edited
  Reviewing --> Approving: Approve, nothing edited
  Confirming --> Approving: confirm
  Confirming --> Reviewing: cancel
  Approving --> Approved: 200, read-only
  Approving --> Reviewing: network error, edits kept
  Approved --> [*]
```

**Shows:** the states a reviewer moves through, from checking sources to editing and approving.
Approve is only reachable from Reviewing, so text in an open form is never approved.
**Leaves out:** hover highlighting, which is a visual aid and not a state.
