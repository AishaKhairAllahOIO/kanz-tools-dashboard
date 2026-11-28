import { NAV_ITEMS } from "@/app/layouts/nav-items";
import { SidebarNavGroup } from "./SidebarNavGroup";
import SidebarNavItem from "./SidebarNavItem";

interface SidebarNavMenuProps {
  onCloseMobile?: () => void;
}

export function SidebarNavMenu({ onCloseMobile }: SidebarNavMenuProps) {
  return (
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
  );
}