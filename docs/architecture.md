# Architecture

How a reviewer checks AI claims against their sources, then approves the document or sends it
back for revision. The decisions are in [ADR 001](adr/001-ADR-Sources.md) (source cards and trust
signals) and [ADR 002](adr/002-ADR-Edits.md) (claim editing, Approve and Revise). Mermaid renders on
GitHub and in most editor previews.

1. [Application architecture and review states](#1-application-architecture-and-review-states):
   the whole system in one picture.
2. [Edit and decision flow](#2-edit-and-decision-flow): the detail of editing, approving and
   sending back.

## 1. Application architecture and review states

```mermaid
flowchart TB

  subgraph UI["Review screen"]
    direction TB
    Heading["QuestionHeading<br/>status line: who, when, reason"]
    List["ClaimList<br/>claims · SourceCard per source"]
    Panel["SourcePanel<br/>full text, passage highlighted"]
    Actions["ReviewActions<br/>Approve and Revise dialogs"]
  end

  subgraph Local["Browser state (useState)"]
    direction TB
    Active["active claim · open source"]
  end

  subgraph Server["Server state (TanStack Query)"]
    direction TB
    Q["useReviewDocument<br/>query"]
    MA["useApproveReviewDocument<br/>mutation"]
    MR["useReviseReviewDocument<br/>mutation"]
  end

  subgraph Net["Network boundary"]
    direction TB
    Req["request&lt;T&gt;()<br/>Zod parse · writes never retry"]
    MSW["MSW handlers · one in-memory document<br/>GET /api/review-document<br/>POST …/approve · POST …/revise<br/>409 once decided"]
  end

  Q -- "document" --> List
  Q -- "status, by, at" --> Heading
  List -- "pick a card" --> Active
  Active --> Panel
  Actions -- "Approve: claims" --> MA
  Actions -- "Revise: reason" --> MR
  MA & MR -. "decided document" .-> Q
  Q & MA & MR --> Req --> MSW
  subgraph States["Review workflow states"]
    direction LR
    Loading(["Loading"])
    LoadError(["Load error"])
    Scanning(["Reviewing claims and cards"])
    SourceOpen(["Source open in panel"])
    Editing(["Editing claims<br/>planned, ADR 002"])
    ApproveDlg(["Approve dialog"])
    ReviseDlg(["Revise dialog<br/>reason required"])
    Approved(["Approved, read-only<br/>by · at"])
    Revision(["Revision needed, read-only<br/>by · at · reason"])
    Loading -- "loaded" --> Scanning
    Loading <-- "failed / Retry" --> LoadError
    Scanning <-- "pick a card / close" --> SourceOpen
    Scanning <-. "Edit / Save or Discard" .-> Editing
    Scanning <-- "Approve / Cancel" --> ApproveDlg
    Scanning <-- "Revise / Cancel" --> ReviseDlg
    ApproveDlg -- "confirm, 200" --> Approved
    ReviseDlg -- "send reason, 200" --> Revision
  end
  MSW ~~~ States
```

**Shows:** the review screen, browser state, TanStack Query and the mocked API, beside the review
workflow states. Picking a card sets the active claim and opens the side panel at the cited
passage. Approve and Revise each open a dialog, and they are the only writes to the server.
Approve sends the claims. Revise sends a required reason. Either one leaves the document
read-only and records who did it and when, which the status line shows. The mock answers 409
once the document is decided.

**Leaves out:** theming, read retries, the test setup, and hover highlighting. Claim editing is
drawn dotted because ADR 002 specifies it but the review screen does not build it yet.

## 2. Edit and decision flow

```mermaid
stateDiagram-v2
  direction LR
  state "Approve dialog" as ApproveDialog
  state "Revise dialog" as ReviseDialog
  state "Approved, read-only<br/>records by, at" as Approved
  state "Revision needed, read-only<br/>records by, at, reason" as RevisionNeeded

  [*] --> Viewing: load document
  Viewing --> Editing: Edit
  Editing --> Editing: type in a claim box
  Editing --> Viewing: Save or Discard
  Viewing --> ApproveDialog: Approve
  Viewing --> ReviseDialog: Revise
  ApproveDialog --> Viewing: Cancel
  ReviseDialog --> Viewing: Cancel
  ApproveDialog --> ApproveDialog: error, try again
  ReviseDialog --> ReviseDialog: no reason, or error
  ApproveDialog --> Approved: confirm, 200
  ReviseDialog --> RevisionNeeded: send reason, 200
  Approved --> [*]
  RevisionNeeded --> [*]
```

**Shows:** Edit opens one form over all claims. Save keeps the edits on the page, and Discard or
Escape drops them. Approve and Revise are only reachable from Viewing, so text in an open form is
never sent. Both open a dialog that stays open while the request runs and shows any error, so the
reviewer can try again. Revise needs a reason. A decision makes the document read-only and
records `by` and `at`, plus the reason for a revision.

**Leaves out:** loading and error states for the first read, and anything after a decision: no
reopening, versions or undo. Editing is specified in ADR 002 and not built yet.
