import { cn } from '@/shared/utils/cn'
import { ChevronDownIcon, XIcon } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import { navGroups, type NavItem } from './sidebarData'
import { useSidebar } from '@/shared/hooks/useSidebar'

/* ------------------------------------------------------------------ */
/* Sub-menu item                                                        */
/* ------------------------------------------------------------------ */
function SubmenuItem({ label, path }: { label: string; path: string }) {
  const { pathname } = useLocation()
  const isActive = pathname === path

  return (
    <li>
      <Link
        to={path}
        className={cn(
          'flex rounded-lg px-4 py-2 text-sm transition-colors',
          isActive
            ? 'bg-blue-50 font-medium text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
            : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-200',
        )}
      >
        {label}
      </Link>
    </li>
  )
}

/* ------------------------------------------------------------------ */
/* Nav item (with optional collapsible sub-items)                      */
/* ------------------------------------------------------------------ */
function SidebarNavItem({
  nav,
  isExpanded,
}: {
  nav: NavItem
  isExpanded: boolean
}) {
  const { pathname } = useLocation()
  const { closeMobile } = useSidebar()

  const hasSubItems = Boolean(nav.subItems?.length)
  const isDirectActive = nav.path ? pathname === nav.path : false
  const hasActiveChild = nav.subItems?.some((s) => pathname === s.path) ?? false

  const [subOpen, setSubOpen] = useState<boolean>(hasActiveChild)

  if (!hasSubItems && nav.path) {
    return (
      <Link
        to={nav.path}
        onClick={closeMobile}
        className={cn(
          'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
          isExpanded ? '' : 'lg:justify-center lg:px-2',
          isDirectActive
            ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
            : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-white',
        )}
      >
        <span className="shrink-0">{nav.icon}</span>
        {isExpanded && <span>{nav.label}</span>}
      </Link>
    )
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => setSubOpen((o) => !o)}
        className={cn(
          'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
          isExpanded ? '' : 'lg:justify-center lg:px-2',
          isDirectActive || hasActiveChild
            ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
            : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-white',
        )}
      >
        <span className="shrink-0">{nav.icon}</span>
        {isExpanded && (
          <>
            <span className="flex-1 text-left">{nav.label}</span>
            <ChevronDownIcon
              className={cn(
                'size-4 transition-transform duration-200',
                subOpen ? 'rotate-180' : '',
              )}
            />
          </>
        )}
      </button>

      {isExpanded && subOpen && nav.subItems && (
        <ul className="ml-9 mt-1 space-y-1">
          {nav.subItems.map((sub) => (
            <SubmenuItem key={sub.path} label={sub.label} path={sub.path} />
          ))}
        </ul>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Sidebar                                                             */
/* ------------------------------------------------------------------ */
export default function Sidebar() {
  const { isOpen, isMobileOpen, closeMobile } = useSidebar()

  return (
    <>
      {/* Mobile backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/50 lg:hidden"
          onClick={closeMobile}
          aria-hidden="true"
        />
      )}

      {/* Sidebar panel */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-30 flex flex-col border-r border-gray-200 bg-white transition-all duration-300 dark:border-gray-700 dark:bg-gray-900',
          // Desktop: expanded = 260px, collapsed = 72px
          'hidden lg:flex',
          isOpen ? 'lg:w-64' : 'lg:w-[72px]',
          // Mobile: overlay, full width 260px, slides in
          isMobileOpen ? 'flex w-64' : '',
          // Always visible on mobile when open
          isMobileOpen ? '!flex' : '',
        )}
      >
        {/* Header */}
        <div
          className={cn(
            'flex h-16 shrink-0 items-center border-b border-gray-200 px-4 dark:border-gray-700',
            isOpen ? 'justify-between' : 'justify-center',
          )}
        >
          {isOpen ? (
            <Link to="/" className="text-xl font-bold text-blue-600 dark:text-blue-400">
              Kanz Tools
            </Link>
          ) : (
            <Link to="/" className="text-xl font-bold text-blue-600 dark:text-blue-400">
              K
            </Link>
          )}
          {/* Mobile close button */}
          <button
            type="button"
            onClick={closeMobile}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 lg:hidden"
          >
            <XIcon className="size-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <div className="flex flex-col gap-6">
            {navGroups.map((group) => (
              <div key={group.groupLabel}>
                {isOpen && (
                  <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                    {group.groupLabel}
                  </p>
                )}
                <div className="space-y-1">
                  {group.items.map((nav) => (
                    <SidebarNavItem key={nav.label} nav={nav} isExpanded={isOpen} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </nav>
      </aside>
    </>
  )
}
