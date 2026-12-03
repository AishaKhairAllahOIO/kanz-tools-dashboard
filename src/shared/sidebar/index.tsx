import { useState } from 'react';
import { Dialog, DialogBackdrop, DialogPanel, TransitionChild } from '@headlessui/react';
import { Menu } from 'lucide-react';
import Logo from '@/components/logo/Logo';
import { SidebarContent } from "./SidebarContent";

interface SidebarProps {
  onLogout?: () => void;
}

export default function Sidebar({ onLogout }: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* هيدر خفيف للموبايل والتابلت فقط */}
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-surface px-4 lg:hidden">
        <div className="flex items-center gap-2.5">
          <Logo />
          <span className="text-base font-bold text-text-primary">
            كنز تولز
          </span>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="فتح القائمة"
          className="rounded-xl border border-border bg-surface p-2 text-text-primary hover:bg-surface-muted transition-colors"
        >
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {/* Drawer للموبايل والتابلت عبر Headless UI */}
      <Dialog
        open={mobileOpen}
        onClose={setMobileOpen}
        className="relative z-50 lg:hidden"
        dir="rtl"
      >
        <DialogBackdrop
          transition
          className="fixed inset-0 bg-secondary/40 backdrop-blur-[1px] transition-opacity duration-200 data-closed:opacity-0"
        />

        <div className="fixed inset-0 flex justify-start">
          <TransitionChild>
            <DialogPanel
              transition
              className="w-72 max-w-[82vw] h-full transition-transform duration-200 ease-out data-closed:translate-x-full"
            >
              <SidebarContent
                onCloseMobile={() => setMobileOpen(false)}
                onLogout={onLogout}
              />
            </DialogPanel>
          </TransitionChild>
        </div>
      </Dialog>

      {/* Sidebar ثابت على الديسكتوب */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0">
        <SidebarContent
          onLogout={onLogout}
        />
      </aside>
    </>
  );
}