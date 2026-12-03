export function initializeTheme(): void {
  try {
    const storedTheme = localStorage.getItem('kanz-theme')
    document.documentElement.dataset.theme = storedTheme === 'light' ? 'light' : 'dark'
  } catch {
    document.documentElement.dataset.theme = 'dark'
  }
}
