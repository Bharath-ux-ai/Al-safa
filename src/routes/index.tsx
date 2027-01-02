import { Navigate, type RouteObject } from 'react-router';
import { RootLayout } from '@/layouts/RootLayout';
import { WebsiteLayout } from '@/layouts/WebsiteLayout';
import { AdminLayout } from '@/layouts/AdminLayout';
import { DemoPage } from '@/modules/demo/DemoPage';
import { HomePage } from '@/modules/website/HomePage';
import { ContactPage } from '@/modules/website/ContactPage';
import * as Site from '@/modules/website/pages';
import { AccountLayout } from '@/modules/customer/web/AccountLayout';
import * as Account from '@/modules/customer/web/pages';
import * as Overview from '@/modules/admin/OverviewPage';
import * as Bookings from '@/modules/admin/BookingsPages';
import * as People from '@/modules/admin/PeoplePages';
import * as Catalog from '@/modules/admin/CatalogPages';
import * as Finance from '@/modules/admin/FinancePages';
import { SettingsPage } from '@/modules/admin/SettingsPage';
import { ErrorPage } from './ErrorPage';
import { RequireRole } from './RequireRole';

const website: RouteObject = {
  element: <WebsiteLayout />, children: [
    { index: true, element: <HomePage /> }, { path: 'services', element: <Site.ServicesPage /> }, { path: 'how-it-works', element: <Site.HowItWorksPage /> },
    { path: 'service-areas', element: <Site.ServiceAreasPage /> }, { path: 'contact', element: <ContactPage /> }, { path: 'privacy', element: <Site.PrivacyPage /> },
    { path: 'terms', element: <Site.TermsPage /> }, { path: 'login', element: <Site.LoginPage /> }, { path: 'register', element: <Site.RegisterPage /> },
    { element: <RequireRole role="customer" login="/login" />, children: [
      { path: 'book', element: <Site.BookPage /> },
      { path: 'account', element: <AccountLayout />, children: [
        { index: true, element: <Account.AccountHome /> }, { path: 'active', element: <Account.AccountActive /> }, { path: 'vehicles', element: <Account.AccountVehicles /> },
        { path: 'payments', element: <Account.AccountPayments /> }, { path: 'profile', element: <Account.AccountProfile /> }, { path: 'bookings', element: <Account.AccountBookings /> },
        { path: 'bookings/:id', element: <Account.AccountBookingDetail /> }, { path: 'bookings/:id/confirmed', element: <Account.AccountConfirmed /> },
        { path: 'bookings/:id/track', element: <Account.AccountTracking /> }, { path: 'bookings/:id/pay', element: <Account.AccountPay /> },
      ] },
    ] },
    { path: '*', element: <Site.NotFoundPage /> },
  ],
};

const admin: RouteObject = {
  path: 'admin', children: [
    { path: 'login', element: <Overview.AdminLogin /> },
    { element: <RequireRole role="admin" login="/admin/login" />, children: [
      { element: <AdminLayout />, children: [
        { index: true, element: <Overview.OverviewPage /> }, { path: 'bookings', element: <Bookings.BookingsPage /> }, { path: 'bookings/:id', element: <Bookings.BookingDetailPage /> },
        { path: 'customers', element: <People.CustomersPage /> }, { path: 'customers/:id', element: <People.CustomerDetailPage /> }, { path: 'technicians', element: <People.TechniciansPage /> }, { path: 'technicians/:id', element: <People.TechnicianDetailPage /> },
        { path: 'services', element: <Catalog.ServicesAdminPage /> }, { path: 'pricing', element: <Catalog.PricingPage /> }, { path: 'payments', element: <Finance.PaymentsPage /> }, { path: 'reports', element: <Finance.ReportsPage /> }, { path: 'settings', element: <SettingsPage /> },
        { path: '*', element: <Navigate to="/admin" replace /> },
      ] },
    ] },
  ],
};

export const routes = (demo: RouteObject[]): RouteObject[] => [
  {
    path: '/',
    element: <RootLayout />,
    errorElement: <ErrorPage />,
    children: [
      { path: 'demo', element: <DemoPage /> },
      { path: 'demo/live', element: <Navigate to="/" replace /> },
      { path: 'app', children: [{ index: true, element: <Navigate to="/" replace /> }, { path: '*', element: <Navigate to="/" replace /> }] },
      { path: 'tech', children: [{ index: true, element: <Navigate to="/admin" replace /> }, { path: '*', element: <Navigate to="/admin" replace /> }] },
      ...demo,
      admin,
      website,
    ],
  },
];
