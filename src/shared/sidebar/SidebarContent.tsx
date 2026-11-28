import { NavLink } from "react-router";
import { Close, Logout } from "@icon-park/react";
import { AppIcon } from "@/components/ui/AppIcon";
import { NAV_ITEMS } from "@/app/layouts/nav-items";
import { SidebarNavGroup } from "./SidebarContent/SidebarNavGroup";
import logo from "@/assets/logo.svg";
import SidebarNavItem from "./SidebarContent/SidebarNavItem";

interface SidebarContentProps {
  onCloseMobile?: () => void;
}

export function SidebarContent({ onCloseMobile }: SidebarContentProps) {
  return (
    <div className="flex h-full flex-col bg-surface border-s border-border px-4 py-6">
      <div className="mb-8 flex items-center justify-between px-2">
        <div className="flex items-center gap-2.5">
          <img src={logo} alt="Logo" className="h-9 w-9" />
          <span className="text-lg font-bold text-text-primary">كنز تولز</span>
        </div>

        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="إغلاق القائمة"
            className="rounded-lg p-1.5 text-text-secondary hover:bg-surface-muted hover:text-text-primary lg:hidden"
          >
            <AppIcon icon={Close} size={18} />
          </button>
        )}
      </div>

      {/* ← this area now scrolls when it overflows */}
      <nav
        aria-label="القائمة الجانبية"
        className="flex-1 min-h-0 overflow-y-auto space-y-1.5 pe-1 scrollbar-thin"
      >
        {NAV_ITEMS.map((item) => {
          if (item.type === "group") {
            return (
              <SidebarNavGroup
                key={item.label}
                group={item}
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
      <div className="border-t border-border pt-4">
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
                اسم المشرف
              </p>
              <p className="truncate text-xs text-text-muted">الملف الشخصي</p>
            </div>
          </NavLink>

          <button
            type="button"
            //   onClick={onLogout}
            title="تسجيل الخروج"
            aria-label="تسجيل الخروج"
            className="shrink-0 rounded-xl p-2.5 text-danger hover:bg-danger-soft transition-colors"
          >
            <AppIcon icon={Logout} size={20} className="rtl:rotate-180" />
          </button>
        </div>
      </div>
    </div>
  );
}
