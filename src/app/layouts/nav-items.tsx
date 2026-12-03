import {
  Box,
  Calendar,
  CategoryManagement,
  ChartHistogram,
  Delivery,
  List,
  Message,
  Peoples,
  Setting,
  Shield,
  Shop,
  ShoppingCart,
  TagOne,
  Tool,
  Wallet,
} from '@icon-park/react';
import type { IconParkIcon } from '@/components/ui/AppIcon';

export interface NavLinkItem {
  type?: 'link';
  label: string;
  to: string;
  icon: IconParkIcon;
  end?: boolean;
  requiresNonSuperAdmin?: boolean;
}

export interface NavGroupItem {
  type: 'group';
  label: string;
  icon: IconParkIcon;
  children: Omit<NavLinkItem, 'type'>[];
}

export type SidebarEntry = NavLinkItem | NavGroupItem;

export const NAV_ITEMS: SidebarEntry[] = [
  { label: 'لوحة التحكم', to: '/', icon: ChartHistogram, end: true },
  {
    type: 'group',
    label: 'الكتالوج',
    icon: CategoryManagement,
    children: [
      { label: 'التصنيفات', to: '/catalog/categories', icon: CategoryManagement },
      { label: 'المنتجات', to: '/catalog/products', icon: Box },
      { label: 'المتغيرات', to: '/catalog/variants', icon: TagOne },
      { label: 'الباقات المختارة', to: '/catalog/curated-packages', icon: ShoppingCart },
    ],
  },
  {
    type: 'group',
    label: 'السوق',
    icon: Shop,
    children: [
      { label: 'الوحدات الفعلية', to: '/marketplace/physical-units', icon: Box },
      { label: 'تقييمات الوحدات', to: '/marketplace/unit-reviews', icon: Message },
    ],
  },
  {
    type: 'group',
    label: 'العمليات',
    icon: List,
    children: [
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
      { label: 'الفنيون', to: '/operations/technicians', icon: Tool },
    ],
  },
  {
    type: 'group',
    label: 'المالية',
    icon: Wallet,
    children: [
      { label: 'المدفوعات', to: '/finance/payouts', icon: Wallet },
    ],
  },
  {
    type: 'group',
    label: 'الإعدادات',
    icon: Setting,
    children: [
      { label: 'مناطق التوصيل', to: '/settings/delivery-zones', icon: Delivery },
      {
        label: 'إدارة المشرفين',
        to: '/settings/admins',
        icon: Shield,
      },
    ],
  },
];
