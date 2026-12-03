import { createContext } from 'react'
import type { StoredAuthSession } from '@/shared/auth/sessionStorage'
import type { AuthSession } from '@/shared/types/api'

export interface AuthSessionContextValue extends StoredAuthSession {
  setSession: (session: AuthSession) => void
  clearSession: () => void
}

export const AuthSessionContext =
  createContext<AuthSessionContextValue | null>(null)
