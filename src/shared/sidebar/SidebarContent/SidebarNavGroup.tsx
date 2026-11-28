import { useLocation } from "react-router";
import {
  Disclosure,
  DisclosureButton,
  DisclosurePanel,
} from "@headlessui/react";
import { Down } from "@icon-park/react";
import { AppIcon } from "@/components/ui/AppIcon";
import type { NavGroupItem } from "@/app/layouts/nav-items";
import SidebarNavItem from "./SidebarNavItem";

interface SidebarNavGroupProps {
  group: NavGroupItem;
  onCloseMobile?: () => void;
}

export function SidebarNavGroup({
  group,
  onCloseMobile,
}: SidebarNavGroupProps) {
  const { pathname } = useLocation();

  // التحقق هل المستخدم داخل أحد مسارات هذه المجموعة
  const hasActiveChild = group.children.some(
    (child) => pathname === child.to || pathname.startsWith(`${child.to}/`),
  );

  return (
    <Disclosure as="div" defaultOpen={hasActiveChild}>
      {({ open }) => (
        <>
          <DisclosureButton
            className={[
              "group flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
              hasActiveChild
                ? "bg-primary-soft/60 text-primary font-semibold"
                : "text-text-secondary hover:bg-surface-muted hover:text-text-primary",
            ].join(" ")}
          >
            <div className="flex items-center gap-3">
              <AppIcon
                icon={group.icon}
                size={20}
                className={
                  hasActiveChild
                    ? "text-primary"
                    : "text-text-muted group-hover:text-text-primary"
                }
              />
              <span>{group.label}</span>
            </div>

            <AppIcon
              icon={Down}
              size={16}
              className={[
                "text-text-muted transition-transform duration-200",
                open ? "rotate-180 text-primary" : "",
              ].join(" ")}
            />
          </DisclosureButton>

          <DisclosurePanel className="mt-1 space-y-1 border-s-2 border-border ms-5 ps-3">
            {group.children.map(({ label, to, icon, end }) => (
              <SidebarNavItem
                key={to}
                to={to}
                end={end}
                underGroup
                onCloseMobile={onCloseMobile}
                icon={icon}
                label={label}
              />
            ))}
          </DisclosurePanel>
        </>
      )}
    </Disclosure>
  );
}
