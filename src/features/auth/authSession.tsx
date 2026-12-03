import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchCurrentAccount } from '@/features/auth/api/authApi'
import { queryClient } from '@/shared/api/queryClient'
import {
  clearStoredAuthSession,
  readStoredAuthSession,
  saveAuthSession,
  saveStoredAuthUser,
} from '@/shared/auth/sessionStorage'
import type { AuthSession } from '@/shared/types/api'
import { AuthSessionContext } from '@/features/auth/authSessionContext'

export function AuthSessionProvider({ children }: { children: ReactNode }) {
  const [session, setStoredSession] = useState(readStoredAuthSession)
  const accountQuery = useQuery({
    queryKey: ['auth', 'account'],
    queryFn: fetchCurrentAccount,
    enabled: Boolean(session?.accessToken),
    retry: false,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  })

  const setSession = useCallback((newSession: AuthSession) => {
    saveAuthSession(newSession)
    queryClient.removeQueries({ queryKey: ['auth', 'account'] })
    setStoredSession({
      accessToken: newSession.accessToken,
      refreshToken: newSession.refreshToken,
      user: newSession.user,
    })
  }, [])

  const clearSession = useCallback(() => {
    clearStoredAuthSession()
    setStoredSession(null)
    queryClient.clear()
  }, [])

  useEffect(() => {
    if (!session?.accessToken || !accountQuery.data) return

    saveStoredAuthUser(accountQuery.data)
  }, [accountQuery.data, session?.accessToken])

  useEffect(() => {
    const handleUnauthorized = () => {
      setStoredSession(null)
      queryClient.clear()
    }
    const handleStorageChange = () => {
      setStoredSession(readStoredAuthSession())
    }

    window.addEventListener('kanz:unauthorized', handleUnauthorized)
    window.addEventListener('storage', handleStorageChange)
    return () => {
      window.removeEventListener('kanz:unauthorized', handleUnauthorized)
      window.removeEventListener('storage', handleStorageChange)
    }
  }, [])

  const value = useMemo(
    () => ({
      accessToken: session?.accessToken ?? '',
      refreshToken: session?.refreshToken ?? null,
      user: accountQuery.data ?? session?.user ?? null,
      setSession,
      clearSession,
    }),
    [accountQuery.data, clearSession, session, setSession],
  )

  return (
    <AuthSessionContext.Provider value={value}>
      {session?.accessToken && accountQuery.isError && (
        <div
          role="alert"
          className="fixed inset-x-4 top-4 z-50 mx-auto max-w-xl rounded-lg border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger shadow-lg"
        >
          {accountQuery.error instanceof Error
            ? accountQuery.error.message
            : 'تعذّر تحميل بيانات الحساب.'}
        </div>
      )}
      {children}
    </AuthSessionContext.Provider>
  )
}
