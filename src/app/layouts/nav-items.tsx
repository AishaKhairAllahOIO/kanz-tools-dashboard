import {
  Box,
  Calendar,
  CategoryManagement,
  ChartHistogram,
  Delivery,
  Dollar,
  Finance,
  List,
  Message,
  Peoples,
  Setting,
  Shield,
  Shop,
  ShoppingCart,
  TagOne,
  Tool,
  Transaction,
  Wallet,
} from '@icon-park/react';
import type { IconParkIcon } from '@/components/ui/AppIcon';

export interface NavLinkItem {
  type?: 'link';
  label: string;
  to: string;
  icon: IconParkIcon;
  end?: boolean;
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
      { label: 'اقتراحات التصنيفات', to: '/catalog/category-suggestions', icon: Message },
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
      { label: 'المزودون', to: '/marketplace/providers', icon: Delivery },
    ],
  },
  {
    type: 'group',
    label: 'العمليات',
    icon: List,
    children: [
      { label: 'الطلبات', to: '/operations/orders', icon: ShoppingCart },
      { label: 'المهام', to: '/operations/tasks', icon: Calendar },
      { label: 'الموظفون', to: '/operations/employees', icon: Peoples },
      { label: 'الفنيون', to: '/operations/technicians', icon: Tool },
    ],
  },
  {
    type: 'group',
    label: 'المالية',
    icon: Finance,
    children: [
      { label: 'المعاملات / سجل الحسابات', to: '/finance/transactions', icon: Transaction },
      { label: 'المدفوعات', to: '/finance/payouts', icon: Wallet },
      { label: 'التأمين', to: '/finance/insurance', icon: Shield },
    ],
  },
  {
    type: 'group',
    label: 'الإعدادات',
    icon: Setting,
    children: [
      { label: 'مناطق التوصيل', to: '/settings/delivery-zones', icon: Delivery },
      { label: 'رسوم التوصيل', to: '/settings/delivery-fees', icon: Dollar },
      { label: 'تسعير الفنيين', to: '/settings/technician-pricing', icon: Tool },
    ],
  },
];
