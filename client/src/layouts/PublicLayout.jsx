import { Outlet, Link, NavLink } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import NotificationDropdown from '../components/NotificationDropdown';
import {
  LayoutDashboard,
  CalendarDays,
  MessageSquare,
  Heart,
  Shield,
  Wrench,
  Clock,
  Menu,
  X,
} from 'lucide-react';
import { useState } from 'react';

export default function PublicLayout() {
  const { user, isAuthenticated, logout, loading } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    await logout();
    setMobileOpen(false);
  }

  const linkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors duration-150 ${
      isActive ? 'text-brand' : 'text-ink-secondary hover:text-ink'
    }`;

  const mobileLinkClass = ({ isActive }) =>
    `flex h-9 items-center gap-2.5 rounded-lg px-3 text-sm font-medium transition-colors duration-150 ${
      isActive
        ? 'bg-brand-soft text-brand-dark border border-brand/20'
        : 'text-ink-secondary hover:bg-surface hover:text-ink border border-transparent'
    }`;

  const ProviderLinks = () => (
    <>
      <NavLink to="/provider/dashboard" className={linkClass} onClick={() => setMobileOpen(false)}>
        Dashboard
      </NavLink>
      <NavLink to="/provider/bookings" className={linkClass} onClick={() => setMobileOpen(false)}>
        Bookings
      </NavLink>
      <NavLink to="/provider/messages" className={linkClass} onClick={() => setMobileOpen(false)}>
        Messages
      </NavLink>
      <NavLink to="/provider/availability" className={linkClass} onClick={() => setMobileOpen(false)}>
        Availability
      </NavLink>
      <NavLink to="/provider/services" className={linkClass} onClick={() => setMobileOpen(false)}>
        My services
      </NavLink>
    </>
  );

  const CustomerLinks = () => (
    <>
      <NavLink to="/dashboard" className={linkClass} onClick={() => setMobileOpen(false)}>
        Dashboard
      </NavLink>
      <NavLink to="/bookings" className={linkClass} onClick={() => setMobileOpen(false)}>
        Bookings
      </NavLink>
      <NavLink to="/messages" className={linkClass} onClick={() => setMobileOpen(false)}>
        Messages
      </NavLink>
      <NavLink to="/favorites" className={linkClass} onClick={() => setMobileOpen(false)}>
        Favorites
      </NavLink>
    </>
  );

  const AdminLinks = () => (
    <>
      <NavLink to="/admin/dashboard" className={linkClass} onClick={() => setMobileOpen(false)}>
        Admin
      </NavLink>
      <NavLink to="/admin/verifications" className={linkClass} onClick={() => setMobileOpen(false)}>
        Verifications
      </NavLink>
      <NavLink to="/admin/messages" className={linkClass} onClick={() => setMobileOpen(false)}>
        Messages
      </NavLink>
    </>
  );

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur-xs">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5 text-base font-semibold text-ink">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-brand text-xs font-medium text-[#fdfbf7]">
              S
            </span>
            <span>StuHelper</span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6">
            <NavLink to="/services" className={linkClass}>
              Services
            </NavLink>
            <NavLink to="/providers" className={linkClass}>
              Providers
            </NavLink>

            {!loading && isAuthenticated ? (
              <>
                {user.role === 'PROVIDER' && <ProviderLinks />}
                {user.role === 'CUSTOMER' && <CustomerLinks />}
                {user.role === 'ADMIN' && <AdminLinks />}

                <NotificationDropdown />
                <NavLink to="/profile" className={linkClass}>
                  Profile
                </NavLink>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-sm font-medium text-muted hover:text-ink transition-colors duration-150"
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={linkClass}>
                  Log in
                </NavLink>
                <NavLink
                  to="/register"
                  className="inline-flex h-9 items-center rounded-lg bg-brand px-4 text-sm font-medium text-[#fdfbf7] hover:bg-brand-dark transition-colors duration-150 active:scale-[0.98]"
                >
                  Get started
                </NavLink>
              </>
            )}
          </nav>

          {/* Mobile menu button */}
          <button
            type="button"
            className="flex md:hidden h-9 w-9 items-center justify-center rounded-lg text-ink-secondary hover:text-ink hover:bg-surface transition-colors duration-150"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" strokeWidth={1.5} />
            ) : (
              <Menu className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-border bg-card px-4 pb-4 pt-3 animate-fade-in">
            <div className="flex flex-col gap-1">
              <NavLink to="/services" className={mobileLinkClass} onClick={() => setMobileOpen(false)}>
                Services
              </NavLink>
              <NavLink to="/providers" className={mobileLinkClass} onClick={() => setMobileOpen(false)}>
                Providers
              </NavLink>

              {!loading && isAuthenticated ? (
                <>
                  {user.role === 'PROVIDER' && (
                    <>
                      <NavLink to="/provider/dashboard" className={mobileLinkClass} onClick={() => setMobileOpen(false)}>
                        <LayoutDashboard className="h-4 w-4 shrink-0" strokeWidth={1.5} /> Dashboard
                      </NavLink>
                      <NavLink to="/provider/bookings" className={mobileLinkClass} onClick={() => setMobileOpen(false)}>
                        <CalendarDays className="h-4 w-4 shrink-0" strokeWidth={1.5} /> Bookings
                      </NavLink>
                      <NavLink to="/provider/messages" className={mobileLinkClass} onClick={() => setMobileOpen(false)}>
                        <MessageSquare className="h-4 w-4 shrink-0" strokeWidth={1.5} /> Messages
                      </NavLink>
                      <NavLink to="/provider/availability" className={mobileLinkClass} onClick={() => setMobileOpen(false)}>
                        <Clock className="h-4 w-4 shrink-0" strokeWidth={1.5} /> Availability
                      </NavLink>
                      <NavLink to="/provider/services" className={mobileLinkClass} onClick={() => setMobileOpen(false)}>
                        <Wrench className="h-4 w-4 shrink-0" strokeWidth={1.5} /> My services
                      </NavLink>
                      <NavLink to="/provider/verification" className={mobileLinkClass} onClick={() => setMobileOpen(false)}>
                        <Shield className="h-4 w-4 shrink-0" strokeWidth={1.5} /> Verification
                      </NavLink>
                    </>
                  )}
                  {user.role === 'CUSTOMER' && (
                    <>
                      <NavLink to="/dashboard" className={mobileLinkClass} onClick={() => setMobileOpen(false)}>
                        <LayoutDashboard className="h-4 w-4 shrink-0" strokeWidth={1.5} /> Dashboard
                      </NavLink>
                      <NavLink to="/bookings" className={mobileLinkClass} onClick={() => setMobileOpen(false)}>
                        <CalendarDays className="h-4 w-4 shrink-0" strokeWidth={1.5} /> Bookings
                      </NavLink>
                      <NavLink to="/messages" className={mobileLinkClass} onClick={() => setMobileOpen(false)}>
                        <MessageSquare className="h-4 w-4 shrink-0" strokeWidth={1.5} /> Messages
                      </NavLink>
                      <NavLink to="/favorites" className={mobileLinkClass} onClick={() => setMobileOpen(false)}>
                        <Heart className="h-4 w-4 shrink-0" strokeWidth={1.5} /> Favorites
                      </NavLink>
                    </>
                  )}
                  {user.role === 'ADMIN' && (
                    <>
                      <NavLink to="/admin/dashboard" className={mobileLinkClass} onClick={() => setMobileOpen(false)}>
                        <LayoutDashboard className="h-4 w-4 shrink-0" strokeWidth={1.5} /> Admin dashboard
                      </NavLink>
                      <NavLink to="/admin/verifications" className={mobileLinkClass} onClick={() => setMobileOpen(false)}>
                        <Shield className="h-4 w-4 shrink-0" strokeWidth={1.5} /> Verifications
                      </NavLink>
                    </>
                  )}

                  <NavLink to="/profile" className={mobileLinkClass} onClick={() => setMobileOpen(false)}>
                    Profile
                  </NavLink>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-1 flex h-9 items-center gap-2.5 rounded-lg px-3 text-sm font-medium text-red-700 hover:bg-red-50 transition-colors duration-150"
                  >
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <NavLink to="/login" className={mobileLinkClass} onClick={() => setMobileOpen(false)}>
                    Log in
                  </NavLink>
                  <NavLink
                    to="/register"
                    className="mt-2 flex h-10 items-center justify-center rounded-lg bg-brand text-sm font-medium text-[#fdfbf7] hover:bg-brand-dark transition-colors duration-150"
                    onClick={() => setMobileOpen(false)}
                  >
                    Get started
                  </NavLink>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-border bg-surface">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2.5 mb-1.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-brand text-[#fdfbf7] text-xs font-medium">
                  S
                </span>
                <span className="font-semibold text-ink">StuHelper</span>
              </div>
              <p className="text-xs text-muted">Nepal&apos;s local services marketplace</p>
            </div>
            <nav className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-ink-secondary">
              <Link to="/services" className="hover:text-ink transition-colors duration-150">
                Services
              </Link>
              <Link to="/providers" className="hover:text-ink transition-colors duration-150">
                Providers
              </Link>
              <Link to="/register" className="hover:text-ink transition-colors duration-150">
                Become a provider
              </Link>
            </nav>
          </div>
          <p className="mt-6 border-t border-border pt-4 text-xs text-muted">
            © 2026 StuHelper
          </p>
        </div>
      </footer>
    </div>
  );
}
