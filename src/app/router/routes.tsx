import type { RouteObject } from 'react-router';
import MainLayout from '../layouts/MainLayout';
import PlaceholderPage from '../PlaceholderPage';
import DashboardPage from '@/features/dashboard/pages/DashboardPage';
import CategoriesPage from '@/features/catalog/pages/CategoriesPage';
import CategorySuggestionsPage from '@/features/catalog/pages/CategorySuggestionsPage';
import ProductsPage from '@/features/catalog/pages/ProductsPage';
import VariantsPage from '@/features/catalog/pages/VariantsPage';
import CuratedPackagesPage from '@/features/catalog/pages/CuratedPackagesPage';
import PhysicalUnitsPage from '@/features/marketplace/pages/PhysicalUnitsPage';
import UnitReviewsPage from '@/features/marketplace/pages/UnitReviewsPage';
import ProvidersPage from '@/features/marketplace/pages/ProvidersPage';
import OrdersPage from '@/features/operations/pages/OrdersPage';
import TasksPage from '@/features/operations/pages/TasksPage';
import EmployeesPage from '@/features/operations/pages/EmployeesPage';
import TechniciansPage from '@/features/operations/pages/TechniciansPage';
import TransactionsPage from '@/features/finance/pages/TransactionsPage';
import PayoutsPage from '@/features/finance/pages/PayoutsPage';
import InsurancePage from '@/features/finance/pages/InsurancePage';
import DeliveryZonesPage from '@/features/settings/pages/DeliveryZonesPage';
import DeliveryFeesPage from '@/features/settings/pages/DeliveryFeesPage';
import TechnicianPricingPage from '@/features/settings/pages/TechnicianPricingPage';
import NotFound from '../NotFound';

export const routes: RouteObject[] = [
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
        element: <PlaceholderPage title="Profile" />,
      },
      {
        path: 'catalog/categories',
        element: <CategoriesPage />,
      },
      {
        path: 'catalog/category-suggestions',
        element: <CategorySuggestionsPage />,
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
        path: 'marketplace/physical-units',
        element: <PhysicalUnitsPage />,
      },
      {
        path: 'marketplace/unit-reviews',
        element: <UnitReviewsPage />,
      },
      {
        path: 'marketplace/providers',
        element: <ProvidersPage />,
      },
      {
        path: 'operations/orders',
        element: <OrdersPage />,
      },
      {
        path: 'operations/tasks',
        element: <TasksPage />,
      },
      {
        path: 'operations/employees',
        element: <EmployeesPage />,
      },
      {
        path: 'operations/technicians',
        element: <TechniciansPage />,
      },
      {
        path: 'finance/transactions',
        element: <TransactionsPage />,
      },
      {
        path: 'finance/payouts',
        element: <PayoutsPage />,
      },
      {
        path: 'finance/insurance',
        element: <InsurancePage />,
      },
      {
        path: 'settings/delivery-zones',
        element: <DeliveryZonesPage />,
      },
      {
        path: 'settings/delivery-fees',
        element: <DeliveryFeesPage />,
      },
      {
        path: 'settings/technician-pricing',
        element: <TechnicianPricingPage />,
      },
    ],
  },
  {
    path: '/signin',
    element: <PlaceholderPage title="Sign in" />,
  },
  {
    path: '*',
    element: <NotFound />,
  },
];
