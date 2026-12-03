import type { RouteObject } from 'react-router';
import MainLayout from '../layouts/MainLayout';
import ProtectedRoute from '../ProtectedRoute';
import GuestRoute from '../GuestRoute';
import NonSuperAdminRoute from '../NonSuperAdminRoute';
import SignInPage from '@/features/auth/pages/SignInPage';
import ForgotPasswordPage from '@/features/auth/pages/ForgotPasswordPage';
import VerifyInvitedAdminPage from '@/features/auth/pages/VerifyInvitedAdminPage';
import ProfilePage from '@/features/auth/pages/ProfilePage';
import DashboardPage from '@/features/dashboard/pages/DashboardPage';
import CategoriesPage from '@/features/catalog/pages/CategoriesPage';
import ProductsPage from '@/features/catalog/pages/ProductsPage';
import VariantsPage from '@/features/catalog/pages/VariantsPage';
import CuratedPackagesPage from '@/features/catalog/pages/CuratedPackagesPage';
import CuratedPackageDetailsPage from '@/features/catalog/pages/CuratedPackageDetailsPage';
import PhysicalUnitsPage from '@/features/marketplace/pages/PhysicalUnitsPage';
import UnitReviewsPage from '@/features/marketplace/pages/UnitReviewsPage';
import TasksPage from '@/features/operations/pages/TasksPage';
import EmployeesPage from '@/features/operations/pages/EmployeesPage';
import TechniciansPage from '@/features/operations/pages/TechniciansPage';
import PayoutsPage from '@/features/finance/pages/PayoutsPage';
import DeliveryZonesPage from '@/features/settings/pages/DeliveryZonesPage';
import AdminAccountsPage from '@/features/admins/pages/AdminAccountsPage';
import NotFound from '../NotFound';

export const routes: RouteObject[] = [
  {
    path: '/forgot-password',
    element: <ForgotPasswordPage />,
  },
  {
    element: <GuestRoute />,
    children: [
      {
        path: '/signin',
        element: <SignInPage />,
      },
      {
        path: '/verify-otp',
        element: <VerifyInvitedAdminPage />,
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/',
        element: <MainLayout />,
        children: [
          {
            index: true,
            element: <DashboardPage />,
          },
          {
            path: 'profile',
            element: <ProfilePage />,
          },
          {
            path: 'catalog/categories',
            element: <CategoriesPage />,
          },
          {
            path: 'catalog/products',
            element: <ProductsPage />,
          },
          {
            path: 'catalog/variants',
            element: <VariantsPage />,
          },
          {
            path: 'catalog/curated-packages',
            element: <CuratedPackagesPage />,
          },
          {
            path: 'catalog/curated-packages/:packageId',
            element: <CuratedPackageDetailsPage />,
          },
          {
            path: 'marketplace/physical-units',
            element: <PhysicalUnitsPage />,
          },
          {
            path: 'marketplace/unit-reviews',
            element: <UnitReviewsPage />,
          },
          {
            path: 'operations',
            element: <NonSuperAdminRoute />,
            children: [
              {
                path: 'tasks',
                element: <TasksPage />,
              },
              {
                path: 'employees',
                element: <EmployeesPage />,
              },
            ],
          },
          {
            path: 'operations/technicians',
            element: <TechniciansPage />,
          },
          {
            path: 'finance/payouts',
            element: <PayoutsPage />,
          },
          {
            path: 'settings/delivery-zones',
            element: <DeliveryZonesPage />,
          },
          {
            path: 'settings/admins',
            element: <AdminAccountsPage />,
          },
        ],
      },
      {
        path: '*',
        element: <NotFound />,
      },
    ],
  },
];
