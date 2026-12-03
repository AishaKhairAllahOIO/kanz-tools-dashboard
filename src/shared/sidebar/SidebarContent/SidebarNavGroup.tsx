import { useId } from 'react'
import { useLocation } from "react-router";
import { Down } from "@icon-park/react";
import { AppIcon } from "@/components/ui/AppIcon";
import type { NavGroupItem } from "@/app/layouts/nav-items";
import SidebarNavItem from "./SidebarNavItem";

interface SidebarNavGroupProps {
  group: NavGroupItem;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onCloseMobile?: () => void;
}

export function SidebarNavGroup({
  group,
  isOpen,
  onOpenChange,
  onCloseMobile,
}: SidebarNavGroupProps) {
  const panelId = useId()
  const { pathname } = useLocation();

  // التحقق هل المستخدم داخل أحد مسارات هذه المجموعة
  const hasActiveChild = group.children.some(
    (child) => pathname === child.to || pathname.startsWith(`${child.to}/`),
  );

  return (
    <div>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => onOpenChange(!isOpen)}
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
            isOpen ? "rotate-180 text-primary" : "",
          ].join(" ")}
        />
      </button>

      <div
        id={panelId}
        aria-hidden={!isOpen}
        inert={!isOpen}
        className={[
          'grid transition-[grid-template-rows] duration-200 ease-in-out motion-reduce:transition-none',
          isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
        ].join(' ')}
      >
        <div className="min-h-0 overflow-hidden">
          <div
            className={[
              'mt-1 space-y-1 border-s-2 border-border ms-5 ps-3 transition-opacity duration-200 ease-in-out motion-reduce:transition-none',
              isOpen ? 'opacity-100' : 'opacity-0',
            ].join(' ')}
          >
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
          </div>
        </div>
      </div>
    </div>
  );
}
