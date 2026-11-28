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
export default function SidebarNavItem({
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
          `group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs ${underGroup ? "ps-6 text-xs" : ""}  font-medium transition-colors`,
          isActive
            ? "bg-primary-soft text-primary font-semibold"
            : "text-text-secondary hover:bg-surface-muted hover:text-text-primary",
        ].join(" ")
      }
    >
      {({ isActive }) => (
        <>
          <AppIcon
            icon={icon}
            size={20}
            className={
              isActive
                ? "text-primary"
                : "text-text-muted group-hover:text-text-primary"
            }
          />
          <span>{label}</span>
        </>
      )}
    </NavLink>
  );
}
