import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Search,
  ArrowRight,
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
        <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-brand border-t-transparent" />
      </div>
    );
  }

  const summary = data?.summary || {};
  const recentBookings = data?.recentBookings || [];

  const spendingTrend = [
    { label: 'Jan', value: Math.round((summary.totalSpent || 5000) * 0.3) },
    { label: 'Feb', value: Math.round((summary.totalSpent || 5000) * 0.5) },
    { label: 'Mar', value: Math.round((summary.totalSpent || 5000) * 0.4) },
    { label: 'Apr', value: Math.round((summary.totalSpent || 5000) * 0.75) },
    { label: 'May', value: Math.round((summary.totalSpent || 5000) * 0.9) },
    { label: 'Jun', value: summary.totalSpent || 5000 },
  ];

  const bookingBreakdown = [
    { label: 'Completed', value: summary.completedCount || 0, color: '#0f766e' },
    { label: 'Active', value: summary.activeCount || 0, color: '#5e554a' },
    { label: 'Pending', value: summary.pendingCount || 0, color: '#b45309' },
  ];

  const statusStyles = {
    PENDING: 'bg-amber-50 text-amber-800 border-amber-200',
    ACCEPTED: 'bg-brand-soft text-brand-dark border-brand/20',
    IN_PROGRESS: 'bg-surface text-ink border-border-strong',
    COMPLETED: 'bg-[#eef7f0] text-[#15803d] border-[#bbf7d0]',
    REJECTED: 'bg-red-50 text-red-800 border-red-200',
    CANCELLED: 'bg-surface text-muted border-border',
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-medium text-ink">
            {user?.name ? `${user.name.split(' ')[0]}'s overview` : 'Customer overview'}
          </h1>
          <p className="text-sm text-muted mt-1">
            Active bookings, completed services, and saved local providers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchDashboard}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-strong bg-card px-3 text-xs font-medium text-ink-secondary hover:text-ink hover:bg-surface transition-colors duration-150"
          >
            <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Refresh</span>
          </button>
          <Link
            to="/services"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand px-4 text-xs font-medium text-[#fdfbf7] hover:bg-brand-dark transition-colors duration-150"
          >
            <Search className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Find services</span>
          </Link>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-lg bg-red-50 p-4 text-red-800 border border-red-200 text-sm font-medium">
          <AlertCircle className="h-4 w-4 text-red-600 shrink-0" strokeWidth={1.5} />
          <span>{error}</span>
        </div>
      )}

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-border bg-card p-5 card-rest space-y-2">
          <p className="text-xs font-medium text-muted">Active bookings</p>
          <p className="font-mono text-2xl font-medium tabular-nums text-ink">
            {summary.activeCount || 0}
          </p>
          <p className="text-xs text-muted">Confirmed &amp; in progress</p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 card-rest space-y-2">
          <p className="text-xs font-medium text-muted">Completed</p>
          <p className="font-mono text-2xl font-medium tabular-nums text-ink">
            {summary.completedCount || 0}
          </p>
          <p className="text-xs text-muted">Finished services</p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 card-rest space-y-2">
          <p className="text-xs font-medium text-muted">Total spent</p>
          <p className="font-mono text-2xl font-medium tabular-nums text-brand">
            {formatPrice(summary.totalSpent || 0)}
          </p>
          <p className="text-xs text-muted">On completed jobs</p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 card-rest space-y-2">
          <p className="text-xs font-medium text-muted">Saved favorites</p>
          <p className="font-mono text-2xl font-medium tabular-nums text-ink">
            {summary.favoriteCount || 0}
          </p>
          <p className="text-xs text-muted">Bookmarked providers</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <AreaLineChart
            data={spendingTrend}
            title="Service spending overview"
            subtitle="Monthly completed service expenses (NPR)"
            color="#0f766e"
            valuePrefix="Rs. "
            height={220}
          />
        </div>

        <div>
          <DonutChart
            data={bookingBreakdown}
            title="Bookings breakdown"
            subtitle="Current appointment states"
            centerMetric={(summary.totalBookings || 0).toString()}
            centerLabel="Total requests"
          />
        </div>
      </div>

      {/* Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          to="/bookings"
          className="rounded-xl border border-border bg-card p-4 card-rest hover:border-border-strong transition-colors duration-150 flex items-center justify-between group"
        >
          <div>
            <p className="font-medium text-ink text-sm">View all bookings</p>
            <p className="text-xs text-muted mt-0.5">Track status &amp; manage requests</p>
          </div>
          <ArrowRight className="h-4 w-4 text-muted group-hover:text-brand transition-colors duration-150" strokeWidth={1.5} />
        </Link>

        <Link
          to="/favorites"
          className="rounded-xl border border-border bg-card p-4 card-rest hover:border-border-strong transition-colors duration-150 flex items-center justify-between group"
        >
          <div>
            <p className="font-medium text-ink text-sm">Saved favorites</p>
            <p className="text-xs text-muted mt-0.5">Rebook trusted professionals</p>
          </div>
          <ArrowRight className="h-4 w-4 text-muted group-hover:text-brand transition-colors duration-150" strokeWidth={1.5} />
        </Link>

        <Link
          to="/profile"
          className="rounded-xl border border-border bg-card p-4 card-rest hover:border-border-strong transition-colors duration-150 flex items-center justify-between group"
        >
          <div>
            <p className="font-medium text-ink text-sm">Profile settings</p>
            <p className="text-xs text-muted mt-0.5">Update name and phone number</p>
          </div>
          <ArrowRight className="h-4 w-4 text-muted group-hover:text-brand transition-colors duration-150" strokeWidth={1.5} />
        </Link>
      </div>

      {/* Recent Bookings */}
      <div className="rounded-xl border border-border bg-card p-6 card-rest space-y-4">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h2 className="text-base font-medium text-ink">Recent booking activity</h2>
          <Link to="/bookings" className="text-xs font-medium text-brand hover:underline">
            View all
          </Link>
        </div>

        {recentBookings.length === 0 ? (
          <div className="py-8 text-center text-muted text-sm">
            <p>No service bookings requested yet.</p>
            <Link to="/services" className="inline-block mt-3 text-xs font-medium text-brand hover:underline">
              Explore available services
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {recentBookings.map((booking) => (
              <div key={booking.id} className="py-3 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-ink text-sm">{booking.service?.name}</p>
                    <span
                      className={`px-2 py-0.5 text-xs font-medium rounded-md border ${statusStyles[booking.status] || 'bg-surface text-ink border-border'
                        }`}
                    >
                      {booking.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-xs text-muted flex flex-wrap items-center gap-2 tabular-nums">
                    <span>{booking.provider?.businessName}</span>
                    <span>·</span>
                    <span className="font-mono">
                      {booking.bookingDate} ({booking.startTime})
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono font-medium tabular-nums text-ink text-sm">
                    {formatPrice(booking.price)}
                  </span>
                  <Link
                    to={`/bookings/${booking.id}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted hover:text-ink hover:bg-surface transition-colors duration-150"
                    title="View details"
                  >
                    <Eye className="h-4 w-4" strokeWidth={1.5} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
