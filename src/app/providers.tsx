import { useState, type ReactNode } from 'react'
import { AuthContext } from '@/shared/hooks/useAuth'

const TOKEN_KEY = 'kanz_token'

export function Providers({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(
    () => Boolean(localStorage.getItem(TOKEN_KEY)),
  )

  function login(token: string) {
    localStorage.setItem(TOKEN_KEY, token)
    setIsAuthenticated(true)
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY)
    setIsAuthenticated(false)
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
