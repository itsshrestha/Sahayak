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
  ChevronRight,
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
    { to: '/provider/services', label: 'My Services & Rates', icon: Briefcase },
    { to: '/provider/availability', label: 'Schedule & Hours', icon: Clock },
    { to: '/provider/bookings', label: 'Customer Bookings', icon: CalendarDays },
    { to: '/provider/messages', label: 'Messages', icon: MessageSquare },
    { to: '/provider/verification', label: 'Verification Badge', icon: ShieldCheck },
    { to: '/provider/profile', label: 'Profile Settings', icon: User },
  ];

  return (
    <div className="flex min-h-screen bg-surface/50 text-ink">
      {/* Mobile Drawer Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Provider Sidebar */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-card border-r border-border flex flex-col transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-6 border-b border-border flex items-center justify-between">
          <Link to="/provider/dashboard" className="flex items-center gap-2 font-extrabold text-base tracking-tight text-ink">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white font-bold shadow-xs">
              P
            </span>
            <div className="flex flex-col">
              <span className="leading-none text-ink font-bold">StuHelper</span>
              <span className="text-[10px] font-bold tracking-wider text-emerald-600 uppercase mt-0.5">
                Provider Hub
              </span>
            </div>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-muted hover:text-ink hover:bg-surface"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Profile Card snippet */}
        {providerProfile && (
          <div className="p-4 mx-3 mt-3 rounded-xl bg-surface border border-border space-y-1">
            <div className="flex items-center gap-1.5">
              <p className="font-bold text-xs text-ink truncate">{providerProfile.businessName}</p>
              {providerProfile.verificationStatus === 'APPROVED' && (
                <BadgeCheck className="h-4 w-4 text-emerald-600 shrink-0" title="Verified Provider" />
              )}
            </div>
            <div className="flex items-center justify-between text-[11px] text-muted">
              <span>{providerProfile.city || 'Nepal'}</span>
              <span
                className={`font-semibold px-1.5 py-0.2 rounded text-[10px] ${
                  providerProfile.verificationStatus === 'APPROVED'
                    ? 'bg-emerald-100 text-emerald-800'
                    : providerProfile.verificationStatus === 'PENDING'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-red-100 text-red-800'
                }`}
              >
                {providerProfile.verificationStatus || 'UNVERIFIED'}
              </span>
            </div>
          </div>
        )}

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <div className="px-3 pb-2 text-[10px] font-bold text-muted uppercase tracking-wider">
            Provider Management
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-xs font-bold'
                      : 'text-muted hover:text-ink hover:bg-surface'
                  }`
                }
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </div>
                <ChevronRight className="h-3.5 w-3.5 opacity-60" />
              </NavLink>
            );
          })}
        </nav>

        {/* Public marketplace link & Logout */}
        <div className="p-3 border-t border-border space-y-1 bg-surface/30">
          <Link
            to="/services"
            target="_blank"
            className="flex items-center justify-between px-3.5 py-2 rounded-lg text-xs font-medium text-muted hover:text-ink hover:bg-surface transition-colors"
          >
            <span className="flex items-center gap-2">
              <ExternalLink className="h-3.5 w-3.5" /> View Public Marketplace
            </span>
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 h-16 bg-card/90 backdrop-blur-md border-b border-border px-4 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-muted hover:text-ink hover:bg-surface"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-muted">
              <Briefcase className="h-4 w-4 text-emerald-600" />
              <span>Provider Professional Portal</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <NotificationDropdown />
            <div className="h-5 w-px bg-border hidden sm:block" />
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs flex items-center justify-center border border-emerald-300">
                {(user?.fullName || user?.name || 'P')[0].toUpperCase()}
              </div>
              <div className="hidden sm:flex flex-col text-left">
                <span className="text-xs font-bold text-ink leading-none">{user?.fullName || user?.name || 'Provider'}</span>
                <span className="text-[10px] font-medium text-muted mt-0.5">Verified Professional</span>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content Outlet */}
        <main className="flex-1 p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
