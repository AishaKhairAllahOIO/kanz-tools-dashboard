import { useAuth } from '@/shared/hooks/useAuth'
import { createBrowserRouter, Navigate, Outlet } from 'react-router'

/* ------------------------------------------------------------------ */
/* Route guards                                                         */
/* ------------------------------------------------------------------ */
function ProtectedRoute() {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />
}

function GuestRoute() {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <Navigate to="/" replace /> : <Outlet />
}

/* ------------------------------------------------------------------ */
/* Router                                                               */
/* ------------------------------------------------------------------ */
export const router = createBrowserRouter([
  /* ---- Guest routes (unauthenticated only) ---- */
  {
    element: <GuestRoute />,
    children: [
      {
        lazy: () =>
          import('./layouts/AuthLayout').then((m) => ({ Component: m.default })),
        children: [
          {
            path: '/login',
            lazy: () =>
              import('@/features/auth/pages/LoginPage').then((m) => ({
                Component: m.default,
              })),
          },
        ],
      },
    ],
  },

  /* ---- Protected routes (authenticated only) ---- */
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/',
        lazy: () =>
          import('./layouts/DashboardLayout').then((m) => ({ Component: m.default })),
        children: [
          {
            index: true,
            lazy: () =>
              import('@/features/products/pages/ProductsPage').then((m) => ({
                Component: m.default,
              })),
          },
          {
            path: 'feedbacks',
            lazy: () =>
              import('@/features/feedbacks/pages/FeedbacksPage').then((m) => ({
                Component: m.default,
              })),
          },
          {
            path: 'admins',
            lazy: () =>
              import('@/features/admins/pages/AdminsPage').then((m) => ({
                Component: m.default,
              })),
          },
          {
            path: 'products',
            lazy: () =>
              import('@/features/products/pages/ProductsPage').then((m) => ({
                Component: m.default,
              })),
          },
          {
            path: 'products/create',
            lazy: () =>
              import('@/features/products/pages/CreateProductPage').then((m) => ({
                Component: m.default,
              })),
          },
          {
            path: 'products/:productId/edit',
            lazy: () =>
              import('@/features/products/pages/EditProductPage').then((m) => ({
                Component: m.default,
              })),
          },
          {
            path: 'categories',
            lazy: () =>
              import('@/features/categories/pages/CategoriesPage').then((m) => ({
                Component: m.default,
              })),
          },
          {
            path: 'clients',
            lazy: () =>
              import('@/features/clients/pages/ClientsPage').then((m) => ({
                Component: m.default,
              })),
          },
          {
            path: 'employees',
            lazy: () =>
              import('@/features/employees/pages/EmployeesPage').then((m) => ({
                Component: m.default,
              })),
          },
          {
            path: 'orders',
            lazy: () =>
              import('@/features/orders/pages/OrdersPage').then((m) => ({
                Component: m.default,
              })),
          },
          {
            path: 'orders/:orderId',
            lazy: () =>
              import('@/features/orders/pages/OrderDetailsPage').then((m) => ({
                Component: m.default,
              })),
          },
          {
            path: 'profile',
            lazy: () =>
              import('@/features/profile/pages/ProfilePage').then((m) => ({
                Component: m.default,
              })),
          },
        ],
      },
    ],
  },

  /* ---- Catch-all ---- */
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
])
