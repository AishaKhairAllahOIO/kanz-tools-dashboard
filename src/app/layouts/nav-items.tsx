import {
  Box,
  Calendar,
  ChartHistogram,
  Peoples,
  Shield,
  ShoppingCart,
} from '@icon-park/react';
import type { IconParkIcon } from '@/components/ui/AppIcon';

export interface NavLinkItem {
  label: string;
  to: string;
  icon: IconParkIcon;
  end?: boolean;
  requiresNonSuperAdmin?: boolean;
  requiresSuperAdmin?: boolean;
}

export const NAV_ITEMS: NavLinkItem[] = [
  { label: 'لوحة التحكم', to: '/', icon: ChartHistogram, end: true },
  { label: 'الباقات المختارة', to: '/catalog/curated-packages', icon: ShoppingCart },
  { label: 'الوحدات الفعلية', to: '/marketplace/physical-units', icon: Box },
  {
    label: 'المهام',
    to: '/operations/tasks',
    icon: Calendar,
    requiresNonSuperAdmin: true,
  },
  {
    label: 'الموظفون',
    to: '/operations/employees',
    icon: Peoples,
    requiresNonSuperAdmin: true,
  },
  {
    label: 'إدارة المشرفين',
    to: '/settings/admins',
    icon: Shield,
    requiresSuperAdmin: true,
  },
];
