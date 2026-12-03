import { Close } from "@icon-park/react";
import { AppIcon } from "@/components/ui/AppIcon";
import Logo from "@/components/logo/Logo";

interface SidebarHeaderProps {
  onCloseMobile?: () => void;
}

export function SidebarHeader({ onCloseMobile }: SidebarHeaderProps) {
  return (
    <div className="mb-8 flex shrink-0 items-center justify-between px-2">
      <div className="flex items-center  w-full gap-2.5 ">
        <Logo></Logo>
        <span className="text-xl italic font-bold text-text-primary">كنز تولز</span>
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
  );
}
