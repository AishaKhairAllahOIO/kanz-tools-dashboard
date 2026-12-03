import { SidebarHeader } from "./SidebarHeader";
import { SidebarNavMenu } from "./SidebarNavMenu";
import { SidebarFooter } from "./SidebarFooter";

interface SidebarContentProps {
  onCloseMobile?: () => void;
  onLogout?: () => void;
}

export function SidebarContent({
  onCloseMobile,
  onLogout,
}: SidebarContentProps) {
  return (
    <div className="flex h-full flex-col bg-surface border-s border-border px-4 py-6">
      <SidebarHeader onCloseMobile={onCloseMobile} />
      <SidebarNavMenu onCloseMobile={onCloseMobile} />
      <SidebarFooter onCloseMobile={onCloseMobile} onLogout={onLogout} />
    </div>
  );
}