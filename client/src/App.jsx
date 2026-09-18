import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import PublicLayout from './layouts/PublicLayout';
import AdminLayout from './layouts/AdminLayout';
import ProviderLayout from './layouts/ProviderLayout';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import ServicesPage from './pages/ServicesPage';
import ProvidersPage from './pages/ProvidersPage';
import ProviderDetailPage from './pages/ProviderDetailPage';
import BookingCheckoutPage from './pages/BookingCheckoutPage';
import BookingsPage from './pages/BookingsPage';
import BookingDetailPage from './pages/BookingDetailPage';
import FavoritesPage from './pages/FavoritesPage';
import MessagesPage from './pages/MessagesPage';
import ProviderDashboardPage from './pages/provider/ProviderDashboardPage';
import ProviderServicesPage from './pages/provider/ProviderServicesPage';
import ProviderAvailabilityPage from './pages/provider/ProviderAvailabilityPage';
import ProviderVerificationPage from './pages/provider/ProviderVerificationPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminVerificationsPage from './pages/admin/AdminVerificationsPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminServicesPage from './pages/admin/AdminServicesPage';
import AdminBookingsPage from './pages/admin/AdminBookingsPage';
import AdminAnalyticsPage from './pages/admin/AdminAnalyticsPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public & Customer Routes */}
          <Route element={<PublicLayout />}>
            {/* Redirect aliases */}
            <Route path="/marketplace" element={<Navigate to="/services" replace />} />
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="/provider" element={<Navigate to="/provider/dashboard" replace />} />

            {/* Public pages */}
            <Route path="/" element={<HomePage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/services/:category" element={<ServicesPage />} />
            <Route path="/providers" element={<ProvidersPage />} />
            <Route path="/providers/:id" element={<ProviderDetailPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />

            {/* Customer Messaging */}
            <Route
              path="/messages"
              element={
                <ProtectedRoute>
                  <MessagesPage />
                </ProtectedRoute>
              }
            />

            {/* Booking flow & management */}
            <Route
              path="/book/:providerId"
              element={
                <ProtectedRoute roles={['CUSTOMER', 'ADMIN']}>
                  <BookingCheckoutPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/bookings"
              element={
                <ProtectedRoute>
                  <BookingsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/bookings/:id"
              element={
                <ProtectedRoute>
                  <BookingDetailPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/favorites"
              element={
                <ProtectedRoute roles={['CUSTOMER', 'ADMIN']}>
                  <FavoritesPage />
                </ProtectedRoute>
              }
            />

            {/* Customer pages */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute roles={['CUSTOMER', 'ADMIN']}>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />

            {/* 404 page within public layout */}
            <Route path="/404" element={<NotFoundPage />} />
          </Route>

          {/* Dedicated Provider Section with ProviderLayout */}
          <Route
            element={
              <ProtectedRoute roles={['PROVIDER']}>
                <ProviderLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/provider/dashboard" element={<ProviderDashboardPage />} />
            <Route path="/provider/services" element={<ProviderServicesPage />} />
            <Route path="/provider/services/new" element={<ProviderServicesPage />} />
            <Route path="/provider/availability" element={<ProviderAvailabilityPage />} />
            <Route path="/provider/verification" element={<ProviderVerificationPage />} />
            <Route path="/provider/bookings" element={<BookingsPage />} />
            <Route path="/provider/bookings/:id" element={<BookingDetailPage />} />
            <Route path="/provider/messages" element={<MessagesPage />} />
            <Route path="/provider/profile" element={<ProfilePage />} />
          </Route>

          {/* Dedicated Admin Section with AdminLayout */}
          <Route
            element={
              <ProtectedRoute roles={['ADMIN']}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/verifications" element={<AdminVerificationsPage />} />
            <Route path="/admin/services" element={<AdminServicesPage />} />
            <Route path="/admin/bookings" element={<AdminBookingsPage />} />
            <Route path="/admin/analytics" element={<AdminAnalyticsPage />} />
            <Route path="/admin/settings" element={<AdminSettingsPage />} />
            <Route path="/admin/messages" element={<MessagesPage />} />
            <Route path="/admin/profile" element={<ProfilePage />} />
          </Route>

          {/* Fallback route */}
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
