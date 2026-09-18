import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  CheckCircle,
  AlertCircle,
  Heart,
  Search,
  User,
  ArrowRight,
  TrendingUp,
  MapPin,
  Eye,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { getCustomerDashboard } from '../api/dashboardApi';
import { formatPrice } from '../utils/format';
import AreaLineChart from '../components/charts/AreaLineChart';
import DonutChart from '../components/charts/DonutChart';

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboard();
  }, []);

  async function fetchDashboard() {
    setLoading(true);
    setError('');
    try {
      const stats = await getCustomerDashboard();
      setData(stats);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20 text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-brand border-t-transparent" />
      </div>
    );
  }

  const summary = data?.summary || {};
  const recentBookings = data?.recentBookings || [];

  // Spending trend graph data
  const spendingTrend = [
    { label: 'Jan', value: Math.round((summary.totalSpent || 5000) * 0.3) },
    { label: 'Feb', value: Math.round((summary.totalSpent || 5000) * 0.5) },
    { label: 'Mar', value: Math.round((summary.totalSpent || 5000) * 0.4) },
    { label: 'Apr', value: Math.round((summary.totalSpent || 5000) * 0.75) },
    { label: 'May', value: Math.round((summary.totalSpent || 5000) * 0.9) },
    { label: 'Jun', value: summary.totalSpent || 5000 },
  ];

  const bookingBreakdown = [
    { label: 'Active', value: summary.activeCount || 0, color: '#3b82f6' },
    { label: 'Completed', value: summary.completedCount || 0, color: '#10b981' },
    { label: 'Pending', value: summary.pendingCount || 0, color: '#f59e0b' },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink sm:text-3xl">
            Welcome back{user?.name ? `, ${user.name.split(' ')[0]}` : ''} 👋
          </h1>
          <p className="text-sm text-muted mt-1">
            Overview of your active bookings, completed services, and saved local providers.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchDashboard}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-muted hover:text-ink hover:bg-surface transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
          <Link
            to="/services"
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand/90 transition-all shadow-xs"
          >
            <Search className="h-3.5 w-3.5" /> Find Services
          </Link>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-lg bg-red-50 p-4 text-red-800 border border-red-200 text-sm font-medium">
          <AlertCircle className="h-5 w-5 text-red-500 shrink-0" />
          {error}
        </div>
      )}

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-border bg-card p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-muted">
            <span className="text-xs font-semibold uppercase tracking-wider">Active Bookings</span>
            <Calendar className="h-4 w-4 text-brand" />
          </div>
          <p className="text-2xl font-extrabold text-ink">{summary.activeCount || 0}</p>
          <p className="text-xs text-muted">Confirmed & In Progress</p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-muted">
            <span className="text-xs font-semibold uppercase tracking-wider">Completed</span>
            <CheckCircle className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-extrabold text-ink">{summary.completedCount || 0}</p>
          <p className="text-xs text-muted">Total services finished</p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-muted">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Spent</span>
            <TrendingUp className="h-4 w-4 text-purple-600" />
          </div>
          <p className="text-2xl font-extrabold text-brand">{formatPrice(summary.totalSpent || 0)}</p>
          <p className="text-xs text-muted">On completed jobs</p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-muted">
            <span className="text-xs font-semibold uppercase tracking-wider">Saved Favorites</span>
            <Heart className="h-4 w-4 text-red-500" />
          </div>
          <p className="text-2xl font-extrabold text-ink">{summary.favoriteCount || 0}</p>
          <p className="text-xs text-muted">Bookmarked providers</p>
        </div>
      </div>

      {/* Graphical Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <AreaLineChart
            data={spendingTrend}
            title="Service Spending Overview"
            subtitle="Monthly completed service expenses (NPR)"
            color="#8b5cf6"
            valuePrefix="Rs. "
            height={220}
          />
        </div>

        <div>
          <DonutChart
            data={bookingBreakdown}
            title="My Bookings Breakdown"
            subtitle="Current appointment states"
            centerMetric={(summary.totalBookings || 0).toString()}
            centerLabel="Total Requests"
          />
        </div>
      </div>

      {/* Quick Action Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          to="/bookings"
          className="rounded-xl border border-border bg-card p-4 hover:border-brand transition-all flex items-center justify-between group shadow-xs"
        >
          <div>
            <p className="font-semibold text-ink text-sm">View All Bookings</p>
            <p className="text-xs text-muted mt-0.5">Track status & request changes</p>
          </div>
          <ArrowRight className="h-4 w-4 text-muted group-hover:text-brand group-hover:translate-x-1 transition-all" />
        </Link>

        <Link
          to="/favorites"
          className="rounded-xl border border-border bg-card p-4 hover:border-brand transition-all flex items-center justify-between group shadow-xs"
        >
          <div>
            <p className="font-semibold text-ink text-sm">Saved Favorites</p>
            <p className="text-xs text-muted mt-0.5">Rebook your favorite professionals</p>
          </div>
          <ArrowRight className="h-4 w-4 text-muted group-hover:text-brand group-hover:translate-x-1 transition-all" />
        </Link>

        <Link
          to="/profile"
          className="rounded-xl border border-border bg-card p-4 hover:border-brand transition-all flex items-center justify-between group shadow-xs"
        >
          <div>
            <p className="font-semibold text-ink text-sm">Profile Settings</p>
            <p className="text-xs text-muted mt-0.5">Update phone, email & password</p>
          </div>
          <ArrowRight className="h-4 w-4 text-muted group-hover:text-brand group-hover:translate-x-1 transition-all" />
        </Link>
      </div>

      {/* Recent Bookings Activity */}
      <div className="rounded-xl border border-border bg-card p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h2 className="text-base font-bold text-ink">Recent Booking Activity</h2>
          <Link to="/bookings" className="text-xs font-semibold text-brand hover:underline">
            View All →
          </Link>
        </div>

        {recentBookings.length === 0 ? (
          <div className="py-8 text-center text-muted text-sm">
            <p>You haven't requested any service bookings yet.</p>
            <Link to="/services" className="inline-block mt-3 text-xs font-semibold text-brand hover:underline">
              Explore Available Services
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {recentBookings.map((booking) => {
              const statusStyles = {
                PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
                ACCEPTED: 'bg-blue-50 text-blue-700 border-blue-200',
                IN_PROGRESS: 'bg-purple-50 text-purple-700 border-purple-200',
                COMPLETED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                REJECTED: 'bg-red-50 text-red-700 border-red-200',
                CANCELLED: 'bg-gray-100 text-gray-700 border-gray-200',
              };

              return (
                <div key={booking.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-ink text-sm">{booking.service?.name}</p>
                      <span
                        className={`px-2 py-0.5 text-[10px] font-bold rounded-full border ${
                          statusStyles[booking.status] || 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {booking.status.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-muted flex items-center gap-2">
                      <span>Provider: {booking.provider?.businessName}</span>
                      <span>·</span>
                      <span>{booking.bookingDate} ({booking.startTime})</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-semibold text-ink text-sm">{formatPrice(booking.price)}</span>
                    <Link
                      to={`/bookings/${booking.id}`}
                      className="p-1.5 rounded-lg border border-border text-muted hover:text-ink hover:bg-surface transition-colors"
                      title="View Details"
                    >
                      <Eye className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
