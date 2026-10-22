import { ApiStatus } from './components/ApiStatus'
import { AssistChip, FilterChip, InputChip } from './components/Chip'
import { ConfirmDialog } from './components/ConfirmDialog'
import { TextAreaField } from './components/TextField'
import { ThemeControls } from './components/ThemeControls'
import { useTheme } from './lib/useTheme'
import { WorkspaceFeedback } from './screens/WorkspaceFeedback'

function App() {
  const { theme, setTheme, colorScheme, setColorScheme } = useTheme()

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant px-4 py-4 sm:px-6">
        <div className="flex flex-wrap items-center gap-4">
          <h1 className="type-title-large">AI Research Review Workspace</h1>
          <ApiStatus />
        </div>
        <ThemeControls
          theme={theme}
          onThemeChange={setTheme}
          colorScheme={colorScheme}
          onColorSchemeChange={setColorScheme}
        />
      </header>

      {/* Bottom padding keeps the last controls clear of the fixed feedback FAB (WCAG 2.4.11). */}
      <main className="mx-auto w-full max-w-[840px] px-4 py-8 sm:px-6 sm:pb-28">
        {/* The "paper": an elevated surface holding one document. No persistence yet. */}
        <form
          aria-labelledby="document-title"
          onSubmit={(event) => event.preventDefault()}
          className="grid gap-6 rounded-lg bg-surface-container-low p-6 shadow-elevation-1 sm:p-8"
        >
          <div className="grid gap-1">
            <h2 id="document-title" className="type-headline-medium">
              Project summary
            </h2>
            <p className="type-body-medium text-on-surface-variant">Draft · Last edited just now</p>
          </div>

          <fieldset className="grid gap-3 border-0 p-0">
            <legend className="type-label-large mb-2 text-on-surface-variant">Document type</legend>
            <div className="flex flex-wrap gap-2">
              <FilterChip selected>Report</FilterChip>
              <FilterChip>Proposal</FilterChip>
              <FilterChip>Specification</FilterChip>
              <FilterChip>Notes</FilterChip>
            </div>
          </fieldset>

          <TextAreaField
            id="summary"
            label="Summary"
            placeholder="Describe the goal, the audience and the key outcomes…"
            supportingText="Plain language. Avoid personal or confidential information."
          />

          <fieldset className="grid gap-2 border-0 p-0">
            <legend className="type-label-large mb-2 text-on-surface-variant">Tags</legend>
            <div className="flex flex-wrap gap-2">
              <InputChip label="Internal" />
              <InputChip label="Research" />
              <InputChip label="Follow-up" />
              <AssistChip>Add tag</AssistChip>
            </div>
          </fieldset>

          <div className="flex flex-wrap justify-end gap-2 border-t border-outline-variant pt-6">
            <ConfirmDialog
              triggerLabel="Cancel"
              triggerVariant="text"
              title="Discard changes?"
              description="Your edits to this summary will be lost. This cannot be undone."
              confirmLabel="Discard"
              cancelLabel="Keep editing"
            />
            <ConfirmDialog
              triggerLabel="Submit"
              title="Submit for review?"
              description="The summary will be locked and sent to the review queue."
              confirmLabel="Submit"
            />
          </div>
        </form>
      </main>

      {/* After main, so it is last in reading and tab order. Fixed from 600px up; below that
          it sits at the end of the page so it can never cover content when zoomed. */}
      <aside
        aria-label="Feedback"
        className="flex justify-end px-4 pb-6 sm:fixed sm:right-6 sm:bottom-6 sm:z-10 sm:p-0"
      >
        <WorkspaceFeedback />
      </aside>
    </>
  )
}

export default App
