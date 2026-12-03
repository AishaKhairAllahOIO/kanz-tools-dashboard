import { useState } from 'react'
import { useLocation } from 'react-router'
import { NAV_ITEMS } from "@/app/layouts/nav-items";
import { useAuthSession } from '@/features/auth/useAuthSession'
import { getAccessTokenRoles } from '@/shared/auth/accessTokenClaims'
import { SidebarNavGroup } from "./SidebarNavGroup";
import SidebarNavItem from "./SidebarNavItem";

interface SidebarNavMenuProps {
  onCloseMobile?: () => void;
}

export function SidebarNavMenu({ onCloseMobile }: SidebarNavMenuProps) {
  const { pathname } = useLocation()
  const { accessToken } = useAuthSession()
  const roles = getAccessTokenRoles(accessToken)
  const visibleItems = NAV_ITEMS.map((item) => {
    if (item.type !== 'group') {
      return item.requiresNonSuperAdmin &&
        (!roles || roles.includes('SUPER_ADMIN'))
        ? null
        : item
    }

    const children = item.children.filter(
      (child) =>
        !child.requiresNonSuperAdmin ||
        (roles !== null && !roles.includes('SUPER_ADMIN')),
    )
    return children.length > 0 ? { ...item, children } : null
  }).filter((item) => item !== null)
  const activeGroup = visibleItems.find(
    (item) =>
      item.type === 'group' &&
      item.children.some(
        (child) =>
          pathname === child.to || pathname.startsWith(`${child.to}/`),
      ),
  )
  const activeGroupLabel =
    activeGroup?.type === 'group' ? activeGroup.label : null
  const [openGroup, setOpenGroup] = useState<string | null>(activeGroupLabel)

  return (
    <nav
      aria-label="القائمة الجانبية"
      className="flex-1 min-h-0 overflow-y-auto space-y-1.5 pe-1 scrollbar-thin"
    >
      {visibleItems.map((item) => {
        if (item.type === "group") {
          return (
            <SidebarNavGroup
              key={item.label}
              group={item}
              isOpen={openGroup === item.label}
              onOpenChange={(isOpen) =>
                setOpenGroup(isOpen ? item.label : null)
              }
              onCloseMobile={onCloseMobile}
            />
          );
        }

        const { label, to, icon, end } = item;
        return (
          <SidebarNavItem
            key={to}
            to={to}
            end={end}
            onCloseMobile={onCloseMobile}
            icon={icon}
            label={label}
          />
        );
      })}
    </nav>
  );
}