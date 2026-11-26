import { createContext, useContext } from 'react'

export interface SidebarContextValue {
  isOpen: boolean         // desktop expanded/collapsed
  isMobileOpen: boolean   // mobile overlay open
  toggle: () => void      // toggle desktop
  toggleMobile: () => void
  closeMobile: () => void
}

export const SidebarContext = createContext<SidebarContextValue | null>(null)

export function useSidebar(): SidebarContextValue {
  const ctx = useContext(SidebarContext)
  if (!ctx) throw new Error('useSidebar must be used inside <SidebarProvider>')
  return ctx
}
