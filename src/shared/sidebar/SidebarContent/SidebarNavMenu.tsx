import { useMemo } from 'react'
import { NAV_ITEMS } from '@/app/layouts/nav-items'
import { useAuthSession } from '@/features/auth/useAuthSession'
import { getAccessTokenRoles } from '@/shared/auth/accessTokenClaims'
import SidebarNavItem from './SidebarNavItem'

interface SidebarNavMenuProps {
  onCloseMobile?: () => void;
}

export function SidebarNavMenu({ onCloseMobile }: SidebarNavMenuProps) {
  const { accessToken } = useAuthSession()

  // getAccessTokenRoles returns an array — derive a stable string key so the
  // useMemo below only re-runs when the token actually changes, not every render.
  const isSuperAdmin = useMemo(() => {
    const roles = getAccessTokenRoles(accessToken)
    return roles !== null && roles.includes('SUPER_ADMIN')
  }, [accessToken])

  const visibleItems = useMemo(
    () =>
      NAV_ITEMS.filter(
        (item) =>
          (!item.requiresNonSuperAdmin || !isSuperAdmin)
          && (!item.requiresSuperAdmin || isSuperAdmin),
      ),
    [isSuperAdmin],
  )

  return (
    <nav
      aria-label="القائمة الجانبية"
      className="flex-1 min-h-0 overflow-y-auto space-y-1.5 pe-1 scrollbar-thin"
    >
      {visibleItems.map(({ label, to, icon, end }) => (
          <SidebarNavItem
            key={to}
            to={to}
            end={end}
            onCloseMobile={onCloseMobile}
            icon={icon}
            label={label}
          />
      ))}
    </nav>
  );
}