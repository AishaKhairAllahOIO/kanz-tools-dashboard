import type { ComponentType } from 'react';
import { Home } from '@icon-park/react';

type IconParkComponentProps = Parameters<typeof Home>[0];

export type IconParkIcon = ComponentType<IconParkComponentProps>;

interface AppIconProps {
  icon: IconParkIcon;
  size?: number | string;
  strokeWidth?: number;
  theme?: IconParkComponentProps['theme'];
  className?: string;
}

export function AppIcon({
  icon: IconComponent,
  size = 20,
  strokeWidth = 2,
  theme = 'outline',
  className = '',
}: AppIconProps) {
  return (
    <IconComponent
      theme={theme}
      size={size}
      strokeWidth={strokeWidth}
      fill="currentColor"
      className={`shrink-0 ${className}`.trim()}
    />
  );
}