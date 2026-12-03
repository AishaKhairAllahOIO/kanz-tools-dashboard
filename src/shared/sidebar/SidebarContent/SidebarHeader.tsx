import { Close, Moon, Sun } from "@icon-park/react";
import { AppIcon } from "@/components/ui/AppIcon";
import Logo from "@/components/logo/Logo";
import { useTheme } from "@/shared/theme/useTheme";

interface SidebarHeaderProps {
  onCloseMobile?: () => void;
}

export function SidebarHeader({ onCloseMobile }: SidebarHeaderProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="mb-6 flex shrink-0 items-center justify-between gap-3 border-b border-border/70 px-2 pb-5">
      <div className="flex min-w-0 items-center gap-3">
        <Logo />
        <div className="min-w-0">
          <p className="truncate text-lg font-bold text-text-primary">
            كنز تولز
          </p>
          <p className="mt-0.5 text-xs text-text-muted">لوحة الإدارة</p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          role="switch"
          aria-checked={theme === "light"}
          aria-label={theme === "light" ? "التبديل إلى الوضع الداكن" : "التبديل إلى الوضع الفاتح"}
          title={theme === "light" ? "الوضع الداكن" : "الوضع الفاتح"}
          onClick={toggleTheme}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface-muted text-primary transition-colors hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        >
          <span key={theme} className="theme-icon-enter">
            <AppIcon icon={theme === "dark" ? Sun : Moon} size={19} />
          </span>
        </button>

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
    </div>
  );
}
