import { useState, useEffect } from 'react';
import { Outlet, Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import NotificationDropdown from '../components/NotificationDropdown';
import { getMyProviderProfile } from '../api/providerApi';
import {
  LayoutDashboard,
  Briefcase,
  Clock,
  CalendarDays,
  MessageSquare,
  ShieldCheck,
  User,
  LogOut,
  Menu,
  X,
  BadgeCheck,
  ExternalLink,
} from 'lucide-react';

export default function ProviderLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [providerProfile, setProviderProfile] = useState(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  async function fetchProfile() {
    try {
      const res = await getMyProviderProfile();
      setProviderProfile(res.data);
    } catch {
      // Ignore profile lookup failure
    }
  }

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  const navItems = [
    { to: '/provider/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/provider/services', label: 'Services & rates', icon: Briefcase },
    { to: '/provider/availability', label: 'Schedule & hours', icon: Clock },
    { to: '/provider/bookings', label: 'Bookings', icon: CalendarDays },
    { to: '/provider/messages', label: 'Messages', icon: MessageSquare },
    { to: '/provider/verification', label: 'Verification', icon: ShieldCheck },
    { to: '/provider/profile', label: 'Profile', icon: User },
  ];

  const statusTone =
    providerProfile?.verificationStatus === 'APPROVED'
      ? 'bg-brand-soft text-brand-dark border-brand/20'
      : providerProfile?.verificationStatus === 'PENDING'
        ? 'bg-amber-50 text-amber-800 border-amber-200'
        : 'bg-red-50 text-red-800 border-red-200';

  return (
    <div className="flex min-h-screen bg-canvas text-ink">
      {/* Mobile drawer backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-ink/30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Provider sidebar */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-card border-r border-border flex flex-col transition-transform duration-200 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        {/* Brand header */}
        <div className="h-16 px-4 border-b border-border flex items-center justify-between">
          <Link to="/provider/dashboard" className="flex items-center gap-2.5 text-ink">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-brand text-[#fdfbf7] text-xs font-medium">
              S
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-base font-semibold leading-none text-ink">StuHelper</span>
              <span className="text-xs text-muted">Provider</span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:text-ink hover:bg-surface transition-colors duration-150"
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* Profile snippet */}
        {providerProfile && (
          <div className="mx-3 mt-4 p-3 rounded-lg bg-surface border border-border space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-ink truncate">
                {providerProfile.businessName}
              </p>
              {providerProfile.verificationStatus === 'APPROVED' && (
                <BadgeCheck className="h-4 w-4 text-brand shrink-0" strokeWidth={1.5} title="Verified Provider" />
              )}
            </div>
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-muted truncate">{providerProfile.city || 'Nepal'}</span>
              <span className={`px-2 py-0.5 rounded-md border font-medium ${statusTone}`}>
                {providerProfile.verificationStatus === 'APPROVED'
                  ? 'Verified'
                  : providerProfile.verificationStatus === 'PENDING'
                    ? 'Pending'
                    : 'Unverified'}
              </span>
            </div>
          </div>
        )}

        {/* Navigation items */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <div className="px-3 mb-2 text-xs font-medium text-muted">
            Workspace
          </div>
          <div className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex h-9 items-center gap-2.5 px-3 rounded-lg text-sm font-medium transition-colors duration-150 ${isActive
                      ? 'bg-brand-soft text-brand-dark border border-brand/20'
                      : 'text-ink-secondary hover:text-ink hover:bg-surface border border-transparent'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                  <span className="truncate">{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </nav>

        {/* Public marketplace link & logout */}
        <div className="p-3 border-t border-border space-y-1">
          <Link
            to="/services"
            target="_blank"
            className="flex h-9 items-center gap-2.5 px-3 rounded-lg text-sm font-medium text-ink-secondary hover:text-ink hover:bg-surface transition-colors duration-150"
          >
            <ExternalLink className="h-4 w-4 shrink-0" strokeWidth={1.5} />
            <span>Public marketplace</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex h-9 items-center gap-2.5 px-3 rounded-lg text-sm font-medium text-red-700 hover:bg-red-50 transition-colors duration-150"
          >
            <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.5} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <header className="sticky top-0 z-30 h-16 bg-card/95 backdrop-blur-xs border-b border-border px-4 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden flex h-9 w-9 items-center justify-center rounded-lg text-ink-secondary hover:text-ink hover:bg-surface transition-colors duration-150"
              aria-label="Open navigation"
            >
              <Menu className="h-4 w-4" strokeWidth={1.5} />
            </button>
            <span className="hidden sm:inline text-sm text-muted">
              Provider workspace
            </span>
          </div>

          <div className="flex items-center gap-4">
            <NotificationDropdown />
            <div className="h-5 w-px bg-border hidden sm:block" />
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-surface border border-border text-ink font-medium text-xs flex items-center justify-center">
                {(user?.fullName || user?.name || 'P')[0].toUpperCase()}
              </div>
              <div className="hidden sm:flex flex-col text-left">
                <span className="text-xs font-medium text-ink leading-tight">
                  {user?.fullName || user?.name || 'Provider'}
                </span>
                <span className="text-xs text-muted leading-tight">Provider account</span>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
