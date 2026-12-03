import { memo } from "react";
import { AppIcon, type IconParkIcon } from "@/components/ui/AppIcon";
import { NavLink } from "react-router";

interface SidebarNavItemProps {
  to: string;
  end?: boolean;
  underGroup?: boolean;
  onCloseMobile?: () => void;
  icon: IconParkIcon;
  label: string;
}

// memo: props are primitives + stable icon ref from NAV_ITEMS (module-level const).
// Re-renders only when active route changes or onCloseMobile identity changes.
const SidebarNavItem = memo(function SidebarNavItem({
  to,
  end,
  underGroup,
  onCloseMobile,
  icon,
  label,
}: SidebarNavItemProps) {
  return (
    <NavLink
      key={to}
      to={to}
      end={end}
      onClick={onCloseMobile}
      className={({ isActive }) =>
        [
          `group relative flex items-center gap-3 rounded-xl px-3 py-2 font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/60 ${underGroup ? "ps-6" : ""}`,
          isActive
            ? "bg-primary/10 font-semibold text-primary shadow-sm shadow-primary/5 before:absolute before:inset-y-2 before:start-0 before:w-1 before:rounded-full before:bg-primary"
            : "text-text-secondary hover:translate-x-[-2px] hover:bg-surface-muted hover:text-text-primary",
        ].join(" ")
      }
    >
      {({ isActive }) => (
        <>
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
              isActive
                ? "bg-primary/15 text-primary"
                : "bg-surface-muted/70 text-text-muted group-hover:text-text-primary"
            }`}
          >
            <AppIcon icon={icon} size={19} />
          </span>
          <span className="text-sm">{label}</span>
        </>
      )}
    </NavLink>
  );
});

export default SidebarNavItem;
