import { useEffect, useState } from 'react'

export type Theme = 'dark' | 'light'

const THEME_EVENT = 'themechange'

function getTheme(): Theme {
  if (typeof document === 'undefined') return 'dark'
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(getTheme)

  useEffect(() => {
    const syncTheme = () => setTheme(getTheme())
    window.addEventListener(THEME_EVENT, syncTheme)
    return () => window.removeEventListener(THEME_EVENT, syncTheme)
  }, [])

  const set = (next: Theme) => {
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem('theme', next)
    } catch {
      // Ignore storage failures; the in-memory theme still updates.
    }
    setTheme(next)
    window.dispatchEvent(new Event(THEME_EVENT))
  }

  const toggle = () => set(theme === 'dark' ? 'light' : 'dark')

  return { theme, set, toggle }
}
