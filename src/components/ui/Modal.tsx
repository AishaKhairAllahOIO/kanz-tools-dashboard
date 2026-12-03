import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'
import { X } from 'lucide-react'
import type { ReactNode } from 'react'

interface ModalProps {
  isOpen: boolean
  title: string
  onClose: () => void
  children: ReactNode
}

export default function Modal({
  isOpen,
  title,
  onClose,
  children,
}: ModalProps) {
  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-50" dir="rtl">
      <DialogBackdrop className="fixed inset-0 bg-black/60 backdrop-blur-[1px]" />
      <div className="fixed inset-0 overflow-y-auto p-4">
        <div className="flex min-h-full items-center justify-center">
          <DialogPanel className="w-full max-w-lg rounded-2xl border border-border bg-surface p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between gap-4">
              <DialogTitle className="text-xl font-bold text-text-primary">
                {title}
              </DialogTitle>
              <button
                type="button"
                onClick={onClose}
                aria-label="إغلاق النافذة"
                className="rounded-lg p-2 text-text-secondary transition hover:bg-surface-muted hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            {children}
          </DialogPanel>
        </div>
      </div>
    </Dialog>
  )
}
