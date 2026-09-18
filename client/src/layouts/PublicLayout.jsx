import { Outlet, Link, NavLink } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import NotificationDropdown from '../components/NotificationDropdown';
import { LayoutDashboard, CalendarDays, MessageSquare, Heart, Shield, Wrench, Clock, Menu, X } from 'lucide-react';
import { useState } from 'react';

export default function PublicLayout() {
  const { user, isAuthenticated, logout, loading } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    await logout();
    setMobileOpen(false);
  }

  const linkClass = ({ isActive }) =>
    `text-sm transition-colors font-medium ${isActive
      ? 'text-brand'
      : 'text-muted hover:text-ink'}`;

  const mobileLinkClass = ({ isActive }) =>
    `flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive
      ? 'bg-brand/10 text-brand'
      : 'text-ink hover:bg-surface'}`;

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
        My Services
      </NavLink>
    </>
  );

  const CustomerLinks = () => (
    <>
      <NavLink to="/dashboard" className={linkClass} onClick={() => setMobileOpen(false)}>
        Dashboard
      </NavLink>
      <NavLink to="/bookings" className={linkClass} onClick={() => setMobileOpen(false)}>
        My Bookings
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
    <div className="flex min-h-screen flex-col bg-white">
      <header className="sticky top-0 z-40 border-b border-border bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4">
          <Link to="/" className="flex items-center gap-2 text-base font-bold tracking-tight text-ink">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand text-white text-xs font-bold">S</span>
            <span>StuHelper</span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-5">
            <NavLink to="/services" className={linkClass}>Services</NavLink>
            <NavLink to="/providers" className={linkClass}>Providers</NavLink>

            {!loading && isAuthenticated ? (
              <>
                {user.role === 'PROVIDER' && <ProviderLinks />}
                {user.role === 'CUSTOMER' && <CustomerLinks />}
                {user.role === 'ADMIN' && <AdminLinks />}

                <NotificationDropdown />
                <NavLink to="/profile" className={linkClass}>Profile</NavLink>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-sm font-medium text-muted hover:text-ink transition-colors"
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={linkClass}>Login</NavLink>
                <NavLink
                  to="/register"
                  className="rounded-lg bg-brand px-4 py-1.5 text-sm font-semibold text-white hover:bg-brand-dark transition-colors shadow-sm"
                >
                  Get Started
                </NavLink>
              </>
            )}
          </nav>

          {/* Mobile burger */}
          <button
            className="flex md:hidden items-center justify-center p-2 rounded-lg text-muted hover:text-ink hover:bg-surface transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-border bg-white px-4 pb-4 pt-2 animate-fade-in">
            <div className="flex flex-col gap-1">
              <NavLink to="/services" className={mobileLinkClass} onClick={() => setMobileOpen(false)}>Services</NavLink>
              <NavLink to="/providers" className={mobileLinkClass} onClick={() => setMobileOpen(false)}>Providers</NavLink>

              {!loading && isAuthenticated ? (
                <>
                  {user.role === 'PROVIDER' && (
                    <>
                      <NavLink to="/provider/dashboard" className={mobileLinkClass} onClick={() => setMobileOpen(false)}><LayoutDashboard className="h-4 w-4" /> Dashboard</NavLink>
                      <NavLink to="/provider/bookings" className={mobileLinkClass} onClick={() => setMobileOpen(false)}><CalendarDays className="h-4 w-4" /> Bookings</NavLink>
                      <NavLink to="/provider/messages" className={mobileLinkClass} onClick={() => setMobileOpen(false)}><MessageSquare className="h-4 w-4" /> Messages</NavLink>
                      <NavLink to="/provider/availability" className={mobileLinkClass} onClick={() => setMobileOpen(false)}><Clock className="h-4 w-4" /> Availability</NavLink>
                      <NavLink to="/provider/services" className={mobileLinkClass} onClick={() => setMobileOpen(false)}><Wrench className="h-4 w-4" /> My Services</NavLink>
                      <NavLink to="/provider/verification" className={mobileLinkClass} onClick={() => setMobileOpen(false)}><Shield className="h-4 w-4" /> Verification</NavLink>
                    </>
                  )}
                  {user.role === 'CUSTOMER' && (
                    <>
                      <NavLink to="/dashboard" className={mobileLinkClass} onClick={() => setMobileOpen(false)}><LayoutDashboard className="h-4 w-4" /> Dashboard</NavLink>
                      <NavLink to="/bookings" className={mobileLinkClass} onClick={() => setMobileOpen(false)}><CalendarDays className="h-4 w-4" /> My Bookings</NavLink>
                      <NavLink to="/messages" className={mobileLinkClass} onClick={() => setMobileOpen(false)}><MessageSquare className="h-4 w-4" /> Messages</NavLink>
                      <NavLink to="/favorites" className={mobileLinkClass} onClick={() => setMobileOpen(false)}><Heart className="h-4 w-4" /> Favorites</NavLink>
                    </>
                  )}
                  {user.role === 'ADMIN' && (
                    <>
                      <NavLink to="/admin/dashboard" className={mobileLinkClass} onClick={() => setMobileOpen(false)}><LayoutDashboard className="h-4 w-4" /> Admin Dashboard</NavLink>
                      <NavLink to="/admin/verifications" className={mobileLinkClass} onClick={() => setMobileOpen(false)}><Shield className="h-4 w-4" /> Verifications</NavLink>
                    </>
                  )}

                  <NavLink to="/profile" className={mobileLinkClass} onClick={() => setMobileOpen(false)}>Profile</NavLink>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors mt-1"
                  >
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <NavLink to="/login" className={mobileLinkClass} onClick={() => setMobileOpen(false)}>Login</NavLink>
                  <NavLink to="/register" className="mx-4 mt-2 block rounded-lg bg-brand py-2.5 text-center text-sm font-semibold text-white" onClick={() => setMobileOpen(false)}>Get Started</NavLink>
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
        <div className="mx-auto max-w-6xl px-4 py-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-brand text-white text-xs font-bold">S</span>
                <span className="font-bold text-ink">StuHelper</span>
              </div>
              <p className="text-xs text-muted">Nepal's trusted local services marketplace</p>
            </div>
            <nav className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted">
              <Link to="/services" className="hover:text-ink transition-colors">Services</Link>
              <Link to="/providers" className="hover:text-ink transition-colors">Providers</Link>
              <Link to="/register" className="hover:text-ink transition-colors">Become a Provider</Link>
            </nav>
          </div>
          <p className="mt-6 text-xs text-muted border-t border-border pt-4">© 2026 StuHelper. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
