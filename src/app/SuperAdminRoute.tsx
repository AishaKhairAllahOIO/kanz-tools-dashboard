import { Navigate, Outlet } from 'react-router'
import { useAuthSession } from '@/features/auth/useAuthSession'
import { getAccessTokenRoles } from '@/shared/auth/accessTokenClaims'

export default function SuperAdminRoute() {
  const { accessToken } = useAuthSession()
  const roles = getAccessTokenRoles(accessToken)

  if (!roles?.includes('SUPER_ADMIN')) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
