import Header from '@/shared/components/Header'
import Sidebar from '@/shared/components/Sidebar'
import { SidebarContext } from '@/shared/hooks/useSidebar'
import { cn } from '@/shared/utils/cn'
import { useState } from 'react'
import { Outlet } from 'react-router'

export default function DashboardLayout() {
  const [isOpen, setIsOpen] = useState(true)
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  function toggle() {
    setIsOpen((o) => !o)
  }
  function toggleMobile() {
    setIsMobileOpen((o) => !o)
  }
  function closeMobile() {
    setIsMobileOpen(false)
  }

  return (
    <SidebarContext.Provider value={{ isOpen, isMobileOpen, toggle, toggleMobile, closeMobile }}>
      <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
        <Sidebar />

        {/* Main content — offset by sidebar width */}
        <div
          className={cn(
            'flex flex-1 flex-col transition-all duration-300',
            // Desktop offset
            isOpen ? 'lg:ml-64' : 'lg:ml-[72px]',
            // Mobile never offsets (sidebar is overlay)
            'ml-0',
          )}
        >
          <Header />
          <main className="flex-1 p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarContext.Provider>
  )
}
