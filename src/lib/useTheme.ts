import { useEffect, useState } from 'react'
import {
  applyColorScheme,
  applyTheme,
  readInitialColorScheme,
  readInitialTheme,
  type ColorScheme,
  type Theme,
} from './theme'

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(readInitialTheme)
  const [colorScheme, setColorScheme] = useState<ColorScheme>(readInitialColorScheme)

  useEffect(() => applyTheme(theme), [theme])
  useEffect(() => applyColorScheme(colorScheme), [colorScheme])

  return { theme, setTheme, colorScheme, setColorScheme }
}
