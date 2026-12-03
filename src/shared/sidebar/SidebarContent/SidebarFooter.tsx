import { NavLink } from "react-router";
import { Logout } from "@icon-park/react";
import { AppIcon } from "@/components/ui/AppIcon";
import { useAuthSession } from "@/features/auth/useAuthSession";

interface SidebarFooterProps {
  onCloseMobile?: () => void;
  onLogout?: () => void;
}

export function SidebarFooter({ onCloseMobile, onLogout }: SidebarFooterProps) {
  const { user } = useAuthSession();

  return (
    <div className="mt-4 shrink-0 border-t border-border pt-4">
      <div className="flex items-center justify-between gap-2">
        <NavLink
          to="/profile"
          onClick={onCloseMobile}
          className={({ isActive }) =>
            [
              "flex min-w-0 flex-1 items-center gap-3 rounded-xl p-2 transition-colors",
              isActive
                ? "bg-primary-soft text-primary"
                : "hover:bg-surface-muted text-text-primary",
            ].join(" ")
          }
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
            م
          </span>
          <div className="min-w-0 flex-1 text-start">
            <p className="truncate text-xs font-semibold text-text-primary">
              {user?.fullName ?? "مدير النظام"}
            </p>
            <p className="truncate text-xs text-text-muted">
              {user?.phone ?? "الملف الشخصي"}
            </p>
          </div>
        </NavLink>

        <button
          type="button"
          onClick={() => onLogout?.()}
          title="تسجيل الخروج"
          aria-label="تسجيل الخروج"
          className="shrink-0 rounded-xl p-2.5 text-danger hover:bg-danger-soft transition-colors"
        >
          <AppIcon icon={Logout} size={20} className="rtl:rotate-180" />
        </button>
      </div>
    </div>
  );
}