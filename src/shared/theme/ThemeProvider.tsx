import {
  useCallback,
  useLayoutEffect,
  useState,
  type ReactNode,
} from 'react'
import { ThemeContext, type Theme } from '@/shared/theme/themeContext'

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() =>
    document.documentElement.dataset.theme === 'light' ? 'light' : 'dark',
  )

  useLayoutEffect(() => {
    const root = document.documentElement
    const previousTheme = root.dataset.theme
    root.dataset.theme = theme

    if (previousTheme === theme) return

    root.classList.add('theme-transitioning')
    const timeoutId = window.setTimeout(() => {
      root.classList.remove('theme-transitioning')
    }, 350)

    try {
      localStorage.setItem('kanz-theme', theme)
    } catch (error) {
      console.error('Unable to save the selected color theme', error)
    }

    return () => window.clearTimeout(timeoutId)
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme((currentTheme) => currentTheme === 'dark' ? 'light' : 'dark')
  }, [])

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}
