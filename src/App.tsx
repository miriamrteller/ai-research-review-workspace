import { ApiStatus } from './components/ApiStatus'
import { ThemeControls } from './components/ThemeControls'
import { useTheme } from './lib/useTheme'
import { ReviewScreen } from './screens/ReviewScreen'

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

      <main className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-6">
        <ReviewScreen />
      </main>
    </>
  )
}

export default App
