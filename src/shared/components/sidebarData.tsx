import {
  BoxIcon,
  ClipboardListIcon,
  FolderIcon,
  LayoutDashboardIcon,
  MessageSquareIcon,
  PackageIcon,
  ShieldIcon,
  ShoppingCartIcon,
  UserCircleIcon,
  UsersIcon,
} from 'lucide-react'

export interface SubItem {
  label: string
  path: string
}

export interface NavItem {
  label: string
  icon: React.ReactNode
  path?: string
  subItems?: SubItem[]
}

export interface NavGroup {
  groupLabel: string
  items: NavItem[]
}

export const navGroups: NavGroup[] = [
  {
    groupLabel: 'Menu',
    items: [
      {
        label: 'Dashboard',
        icon: <LayoutDashboardIcon className="size-5" />,
        path: '/',
      },
      {
        label: 'Products',
        icon: <PackageIcon className="size-5" />,
        subItems: [
          { label: 'All Products', path: '/products' },
          { label: 'Create Product', path: '/products/create' },
        ],
      },
      {
        label: 'Categories',
        icon: <FolderIcon className="size-5" />,
        path: '/categories',
      },
      {
        label: 'Orders',
        icon: <ShoppingCartIcon className="size-5" />,
        subItems: [
          { label: 'All Orders', path: '/orders' },
        ],
      },
      {
        label: 'Clients',
        icon: <UsersIcon className="size-5" />,
        path: '/clients',
      },
      {
        label: 'Feedbacks',
        icon: <MessageSquareIcon className="size-5" />,
        path: '/feedbacks',
      },
    ],
  },
  {
    groupLabel: 'Management',
    items: [
      {
        label: 'Admins',
        icon: <ShieldIcon className="size-5" />,
        path: '/admins',
      },
      {
        label: 'Employees',
        icon: <ClipboardListIcon className="size-5" />,
        path: '/employees',
      },
      {
        label: 'Profile',
        icon: <UserCircleIcon className="size-5" />,
        path: '/profile',
      },
      {
        label: 'UI Elements',
        icon: <BoxIcon className="size-5" />,
        path: '/ui',
      },
    ],
  },
]
