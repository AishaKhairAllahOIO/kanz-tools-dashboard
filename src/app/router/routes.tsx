import { lazy } from 'react';
import type { RouteObject } from 'react-router';
import MainLayout from '../layouts/MainLayout';
import ProtectedRoute from '../ProtectedRoute';
import GuestRoute from '../GuestRoute';
import NonSuperAdminRoute from '../NonSuperAdminRoute';
import SuperAdminRoute from '../SuperAdminRoute';
import NotFound from '../NotFound';

// Lazy-loaded page bundles — each route gets its own async chunk.
// Guard components and MainLayout stay eagerly imported (always needed).
const SignInPage             = lazy(() => import('@/features/auth/pages/SignInPage'));
const ForgotPasswordPage     = lazy(() => import('@/features/auth/pages/ForgotPasswordPage'));
const VerifyInvitedAdminPage = lazy(() => import('@/features/auth/pages/VerifyInvitedAdminPage'));
const ProfilePage            = lazy(() => import('@/features/auth/pages/ProfilePage'));
const DashboardPage          = lazy(() => import('@/features/dashboard/pages/DashboardPage'));
const CuratedPackagesPage    = lazy(() => import('@/features/catalog/pages/CuratedPackagesPage'));
const CuratedPackageDetailsPage = lazy(() => import('@/features/catalog/pages/CuratedPackageDetailsPage'));
const PhysicalUnitsPage      = lazy(() => import('@/features/marketplace/pages/PhysicalUnitsPage'));
const TasksPage              = lazy(() => import('@/features/operations/pages/TasksPage'));
const EmployeesPage          = lazy(() => import('@/features/operations/pages/EmployeesPage'));
const AdminAccountsPage      = lazy(() => import('@/features/admins/pages/AdminAccountsPage'));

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
            path: 'settings/admins',
            element: <SuperAdminRoute />,
            children: [
              {
                index: true,
                element: <AdminAccountsPage />,
              },
            ],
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
