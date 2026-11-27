import { useState } from 'react';
import { Outlet, Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import NotificationDropdown from '../components/NotificationDropdown';
import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  Layers,
  CalendarDays,
  BarChart3,
  Settings,
  MessageSquare,
  User,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  const navItems = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/verifications', label: 'Verifications', icon: ShieldCheck },
    { to: '/admin/services', label: 'Services & categories', icon: Layers },
    { to: '/admin/bookings', label: 'Bookings', icon: CalendarDays },
    { to: '/admin/messages', label: 'Messages', icon: MessageSquare },
    { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
    { to: '/admin/profile', label: 'Profile', icon: User },
  ];

  return (
    <div className="flex min-h-screen bg-canvas text-ink">
      {/* Mobile drawer backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-ink/30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Admin sidebar */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-card border-r border-border flex flex-col transition-transform duration-200 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        {/* Brand header */}
        <div className="h-16 px-4 border-b border-border flex items-center justify-between">
          <Link to="/admin/dashboard" className="flex items-center gap-2.5 text-ink">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-brand text-[#fdfbf7] text-xs font-medium">
              S
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-base font-semibold leading-none text-ink">StuHelper</span>
              <span className="text-xs text-muted">Admin</span>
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

        {/* Navigation items */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <div className="px-3 mb-2 text-xs font-medium text-muted">
            Platform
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

        {/* Public site link & logout */}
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
              Platform administration
            </span>
          </div>

          <div className="flex items-center gap-4">
            <NotificationDropdown />
            <div className="h-5 w-px bg-border hidden sm:block" />
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-surface border border-border text-ink font-medium text-xs flex items-center justify-center">
                {(user?.fullName || user?.name || 'A')[0].toUpperCase()}
              </div>
              <div className="hidden sm:flex flex-col text-left">
                <span className="text-xs font-medium text-ink leading-tight">
                  {user?.fullName || user?.name || 'Admin'}
                </span>
                <span className="text-xs text-muted leading-tight">Administrator</span>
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
