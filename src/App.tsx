import { ApiStatus } from './components/ApiStatus'
import { ThemeControls } from './components/ThemeControls'
import { useTheme } from './lib/useTheme'
import { ReviewScreen } from './screens/ReviewScreen'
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

      {/* Bottom padding keeps the last controls clear of the fixed feedback FAB, which sits
          higher below 1200px to clear the decision bar (WCAG 2.4.11). */}
      <main className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-6 sm:pb-40 lg:pb-28">
        <ReviewScreen />
      </main>

      {/* After main, so it is last in reading and tab order. Fixed from 600px up; below that
          it sits at the end of the page so it can never cover content when zoomed. Below 1200px
          it rides above the sticky decision bar, which then spans the full width. */}
      <aside
        aria-label="Feedback"
        className="flex justify-end px-4 pb-6 sm:fixed sm:right-6 sm:bottom-24 sm:z-10 lg:bottom-6 sm:p-0"
      >
        <WorkspaceFeedback />
      </aside>
    </>
  )
}

export default App
