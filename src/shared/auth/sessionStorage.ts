import type { AuthSession, AuthUser } from '@/shared/types/api'

const ACCESS_TOKEN_STORAGE_KEY = 'kanz_token'
const REFRESH_TOKEN_STORAGE_KEY = 'kanz_refresh_token'
const USER_STORAGE_KEY = 'kanz_user'

export interface StoredAuthSession {
  accessToken: string
  refreshToken: string | null
  user: AuthUser | null
}

function isAuthUser(value: unknown): value is AuthUser {
  if (typeof value !== 'object' || value === null) return false

  const user = value as Partial<AuthUser>
  return (
    typeof user.id === 'string' &&
    typeof user.fullName === 'string' &&
    typeof user.phone === 'string' &&
    (user.status === 'ACTIVE' || user.status === 'SUSPENDED')
  )
}

export function readStoredAuthSession(): StoredAuthSession | null {
  const accessToken = localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY)
  if (!accessToken) return null

  const serializedUser = localStorage.getItem(USER_STORAGE_KEY)
  let user: AuthUser | null = null

  if (serializedUser) {
    try {
      const parsedUser: unknown = JSON.parse(serializedUser)
      if (isAuthUser(parsedUser)) user = parsedUser
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error
    }
  }

  return {
    accessToken,
    refreshToken: localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY),
    user,
  }
}

export function saveAuthSession(session: AuthSession): void {
  localStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, session.accessToken)
  localStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, session.refreshToken)
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(session.user))
}

export function saveStoredAuthUser(user: AuthUser): void {
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user))
}

export function clearStoredAuthSession(): void {
  localStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY)
  localStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY)
  localStorage.removeItem(USER_STORAGE_KEY)
}

export function getStoredRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY)
}
