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
import { AppLayout } from '@/modules/customer/app/AppLayout';
import * as Entry from '@/modules/customer/app/EntryScreens';
import * as Home from '@/modules/customer/app/HomeScreens';
import * as AppBooking from '@/modules/customer/app/BookingScreens';
import * as AppProfile from '@/modules/customer/app/ProfileScreens';
import { TechShell, TechTabs } from '@/modules/technician/TechLayout';
import * as Tech from '@/modules/technician/HomeScreens';
import * as Job from '@/modules/technician/JobScreens';
import * as TechAccount from '@/modules/technician/AccountScreens';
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

const customerApp: RouteObject = {
  path: 'app', element: <AppLayout />, children: [
    { index: true, element: <Entry.SplashScreen /> }, { path: 'welcome', element: <Entry.WelcomeScreen /> }, { path: 'login', element: <Entry.AppLogin /> }, { path: 'register', element: <Entry.AppRegister /> },
    { element: <RequireRole role="customer" login="/app/login" />, children: [
      { path: 'otp', element: <Entry.OtpScreen /> }, { path: 'home', element: <Home.HomeScreen /> }, { path: 'services', element: <Home.ServicesScreen /> }, { path: 'emergency', element: <Home.EmergencyScreen /> },
      { path: 'vehicles', element: <AppProfile.VehiclesScreen /> }, { path: 'book', element: <AppBooking.AppBook /> }, { path: 'booked/:id', element: <AppBooking.AppBooked /> }, { path: 'active', element: <AppBooking.AppActive /> },
      { path: 'track/:id', element: <AppBooking.AppTrack /> }, { path: 'bookings', element: <AppBooking.AppBookings /> }, { path: 'bookings/:id', element: <AppBooking.AppBookingDetail /> }, { path: 'pay/:id', element: <AppBooking.AppPay /> },
      { path: 'payments', element: <AppProfile.PaymentsScreen /> }, { path: 'profile', element: <AppProfile.ProfileScreen /> }, { path: 'help', element: <AppProfile.HelpScreen /> },
    ] },
    { path: '*', element: <Navigate to="/app/home" replace /> },
  ],
};

const technicianApp: RouteObject = {
  path: 'tech', element: <TechShell />, children: [
    { path: 'login', element: <Tech.TechLogin /> },
    { element: <RequireRole role="technician" login="/tech/login" />, children: [
      { element: <TechTabs />, children: [
        { index: true, element: <Tech.TechHome /> }, { path: 'jobs', element: <Tech.TechJobs /> }, { path: 'jobs/:id', element: <Job.TechJob /> }, { path: 'jobs/:id/navigate', element: <Job.TechNavigate /> },
        { path: 'history', element: <Tech.TechHistory /> }, { path: 'earnings', element: <TechAccount.TechEarnings /> }, { path: 'profile', element: <TechAccount.TechProfile /> },
      ] },
    ] },
    { path: '*', element: <Navigate to="/tech" replace /> },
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
  { path: '/', element: <RootLayout />, errorElement: <ErrorPage />, children: [{ path: 'demo', element: <DemoPage /> }, ...demo, customerApp, technicianApp, admin, website] },
];
