import { Navigate, Outlet } from 'react-router'
import { useAuthSession } from '@/features/auth/useAuthSession'

export default function GuestRoute() {
  const { accessToken } = useAuthSession()
  return accessToken ? <Navigate to="/" replace /> : <Outlet />
}
