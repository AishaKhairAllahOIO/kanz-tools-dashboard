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
  const userInitial = user?.fullName?.trim().charAt(0) || "؟";

  return (
    <div className="mt-4 shrink-0 border-t border-border pt-4">
      <div className="flex items-center gap-2 rounded-2xl border border-border bg-canvas/70 p-2">
        <NavLink
          to="/profile"
          onClick={onCloseMobile}
          className={({ isActive }) =>
            [
              "flex min-h-12 min-w-0 flex-1 items-center gap-3 rounded-xl px-2 py-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
              isActive
                ? "bg-primary-soft text-primary"
                : "text-text-primary hover:bg-surface-muted",
            ].join(" ")
          }
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-primary/10 text-sm font-bold text-primary">
            {userInitial}
          </span>
          <div className="min-w-0 flex-1 text-start">
            <p className="truncate text-xs font-semibold text-text-primary">
              {user?.fullName ?? "مدير النظام"}
            </p>
            <p className="truncate text-xs text-text-muted">
              {user?.phone ?? "عرض الملف الشخصي"}
            </p>
          </div>
        </NavLink>

        <button
          type="button"
          onClick={onLogout}
          title="تسجيل الخروج"
          aria-label="تسجيل الخروج"
          className="shrink-0 rounded-xl border border-transparent p-2.5 text-danger transition-colors hover:border-danger/20 hover:bg-danger-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger/60"
        >
          <AppIcon icon={Logout} size={20} className="rtl:rotate-180" />
        </button>
      </div>
    </div>
  );
}