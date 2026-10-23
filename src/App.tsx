import { ApiStatus } from './components/ApiStatus'
import { cn } from './lib/cn'
import { ThemeControls } from './components/ThemeControls'
import { useTheme } from './lib/useTheme'
import { ReviewScreen } from './screens/ReviewScreen'
import { WorkspaceFeedback } from './screens/WorkspaceFeedback'

function App() {
  const { theme, setTheme, colorScheme, setColorScheme } = useTheme()

  return (
    // From `lg` the app is one viewport tall: header, then main fills the rest. The page never
    // scrolls; main only scrolls if its content cannot fit (short windows, zoom).
    <div className="lg:flex lg:h-dvh lg:flex-col">
      {/* From `lg` the header tucks away above the viewport, leaving a thin strip. It slides
          back on hover at the top edge, when a control in it has focus or an open menu, and
          whenever it shows an alert (the API is down), so nothing hides from the keyboard. */}
      <header
        className={cn(
          'flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant px-4 py-4 sm:px-6',
          'lg:fixed lg:inset-x-0 lg:top-0 lg:z-20 lg:bg-surface lg:py-2 lg:shadow-elevation-2',
          'lg:-translate-y-[calc(100%-0.375rem)] motion-safe:lg:transition-transform motion-safe:lg:duration-(--md-sys-motion-duration-short4) motion-safe:lg:ease-standard',
          'lg:hover:translate-y-0 lg:focus-within:translate-y-0 lg:has-[[data-popup-open]]:translate-y-0 lg:has-[[role=alert]]:translate-y-0',
          // A hit zone just under the strip, so the pointer can reach the bar without a gap. It ends
          // above main's top padding, so it never covers a control on the page.
          'lg:after:absolute lg:after:inset-x-0 lg:after:top-full lg:after:h-2',
        )}
      >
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
          higher below 1200px to clear the decision bar (WCAG 2.4.11). From lg, main scrolls
          on its own, so its scroll padding keeps focus clear of the sticky decision bar. */}
      <main className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-6 sm:pb-40 lg:min-h-0 lg:flex-1 lg:scroll-pb-20 lg:overflow-y-auto lg:pt-5 lg:pb-20">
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
    </div>
  )
}

export default App
