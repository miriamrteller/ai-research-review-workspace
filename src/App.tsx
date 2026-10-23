import { Toast } from '@base-ui/react/toast'
import { useRef } from 'react'
import { Toaster } from './components/Toaster'
import { ApiHealthToast } from './screens/ApiHealthToast'
import { ReviewScreen } from './screens/ReviewScreen'
import { WorkspaceFeedback } from './screens/WorkspaceFeedback'

function App() {
  const titleRef = useRef<HTMLHeadingElement>(null)

  return (
    // No top bar: the review is the whole page. The API's health is a toast in the bottom-left
    // corner, and theme and scheme are set from the URL (?theme=brand&scheme=dark).
    <Toast.Provider limit={1}>
      {/* From `lg` the app is one viewport tall. The page never scrolls; main only scrolls if
          its content cannot fit (short windows, zoom). */}
      <div className="lg:flex lg:h-dvh lg:flex-col lg:[--page-top:clamp(1.75rem,calc(8dvh-1.5rem),4rem)] lg:[--page-x:clamp(1.5rem,calc(25vw-18.5rem),4rem)]">
        {/* Bottom padding keeps the last controls clear of the fixed feedback FAB, which sits
            higher below 1200px to clear the decision bar (WCAG 2.4.11). From lg, main scrolls
            on its own, so its scroll padding keeps focus clear of the sticky decision bar. */}
        <main className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-6 sm:pb-40 lg:min-h-0 lg:flex-1 lg:scroll-pb-20 lg:overflow-y-auto lg:px-(--page-x) lg:scroll-pt-20 lg:pt-(--page-top) lg:pb-[clamp(1.25rem,3dvh,2.5rem)]">
          {/* The page's name for screen readers; sighted reviewers see it in the tab title. */}
          <h1 ref={titleRef} tabIndex={-1} className="sr-only">
            AI Research Review Workspace
          </h1>
          <ReviewScreen />
        </main>

        {/* After main, so it is last in reading and tab order. Fixed from 600px up; below that
            it sits at the end of the page so it can never cover content when zoomed. Below 1200px
            it rides above the sticky decision bar, which then spans the full width. */}
        <aside
          aria-label="Feedback"
          className="flex justify-end px-4 pb-6 sm:fixed sm:right-6 sm:bottom-24 sm:z-10 sm:p-0 lg:top-(--page-top) lg:right-[max(var(--page-x),calc((100vw-1400px)/2+var(--page-x)))] lg:bottom-auto"
        >
          <WorkspaceFeedback />
        </aside>
      </div>

      <ApiHealthToast
        returnFocusTo={() => document.getElementById('review-question') ?? titleRef.current}
      />
      <Toaster />
    </Toast.Provider>
  )
}

export default App
