import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuthSession } from '@/features/auth/useAuthSession'

export default function ProtectedRoute() {
  const { accessToken } = useAuthSession()
  const location = useLocation()

  if (!accessToken) {
    const redirect = `${location.pathname}${location.search}${location.hash}`
    return (
      <Navigate
        to={`/signin?redirect=${encodeURIComponent(redirect)}`}
        replace
      />
    )
  }

  return <Outlet />
}
