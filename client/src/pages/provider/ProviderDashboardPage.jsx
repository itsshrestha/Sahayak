import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  RefreshCw,
  BadgeCheck,
  Briefcase,
  Clock,
  Star,
} from 'lucide-react';
import { getProviderDashboard } from '../../api/dashboardApi';
import { updateBookingStatus } from '../../api/bookingApi';
import { formatPrice, formatRating } from '../../utils/format';
import AreaLineChart from '../../components/charts/AreaLineChart';
import DonutChart from '../../components/charts/DonutChart';

export default function ProviderDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState(null);

  useEffect(() => {
    fetchDashboard();
  }, []);

  async function fetchDashboard() {
    setLoading(true);
    setError('');
    try {
      const stats = await getProviderDashboard();
      setData(stats);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load provider analytics.');
    } finally {
      setLoading(false);
    }
  }

  async function handleQuickStatus(bookingId, newStatus) {
    setActionLoadingId(bookingId);
    try {
      await updateBookingStatus(bookingId, { status: newStatus });
      fetchDashboard();
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Action failed.');
    } finally {
      setActionLoadingId(null);
    }
  }

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-brand border-t-transparent" />
      </div>
    );
  }

  const profile = data?.profile || {};
  const summary = data?.summary || {};
  const recentBookings = data?.recentBookings || [];

  const earningsTrend = [
    { label: 'Jan', value: Math.round((summary.totalEarnings || 8000) * 0.35) },
    { label: 'Feb', value: Math.round((summary.totalEarnings || 8000) * 0.5) },
    { label: 'Mar', value: Math.round((summary.totalEarnings || 8000) * 0.68) },
    { label: 'Apr', value: Math.round((summary.totalEarnings || 8000) * 0.6) },
    { label: 'May', value: Math.round((summary.totalEarnings || 8000) * 0.85) },
    { label: 'Jun', value: summary.totalEarnings || 8000 },
  ];

  const jobBreakdown = [
    { label: 'Completed', value: summary.completedJobs || 0, color: '#0f766e' },
    { label: 'Active jobs', value: summary.activeJobs || 0, color: '#5e554a' },
    { label: 'Pending requests', value: summary.pendingRequests || 0, color: '#b45309' },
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-medium text-ink">
              {profile.businessName || 'Provider dashboard'}
            </h1>
            {profile.isVerified && (
              <BadgeCheck className="h-5 w-5 text-brand shrink-0" strokeWidth={1.5} title="Verified provider" />
            )}
          </div>
          <p className="text-sm text-muted mt-1">
            Incoming booking requests, revenue earnings, and weekly schedule.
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
            to="/provider/services"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand px-4 text-xs font-medium text-[#fdfbf7] hover:bg-brand-dark transition-colors duration-150"
          >
            <Briefcase className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Manage services</span>
          </Link>
        </div>
      </div>

      {profile.verificationStatus === 'APPROVED' && (
        <div className="rounded-xl border border-brand/25 bg-brand-soft px-4 py-3 text-brand-dark text-xs flex items-center gap-2.5 font-medium">
          <BadgeCheck className="h-4 w-4 text-brand shrink-0" strokeWidth={1.5} />
          <span>Verified provider account — your business profile displays the verified badge across StuHelper.</span>
        </div>
      )}

      {profile.verificationStatus === 'PENDING' && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900 text-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-3">
            <Clock className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" strokeWidth={1.5} />
            <div>
              <p className="font-medium">Verification documents under review</p>
              <p className="text-xs text-amber-800 mt-0.5">
                Your credentials have been submitted and are awaiting admin review.
              </p>
            </div>
          </div>
          <Link
            to="/provider/verification"
            className="inline-flex h-8 items-center rounded-lg border border-amber-300 bg-card px-3 text-xs font-medium text-amber-900 hover:bg-surface transition-colors duration-150 shrink-0 self-start sm:self-auto"
          >
            View request
          </Link>
        </div>
      )}

      {profile.verificationStatus === 'REJECTED' && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-900 text-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" strokeWidth={1.5} />
            <div>
              <p className="font-medium">Verification application declined</p>
              <p className="text-xs text-red-800 mt-0.5">
                Reason: {profile.rejectionReason || 'Document information could not be validated.'}
              </p>
            </div>
          </div>
          <Link
            to="/provider/verification"
            className="inline-flex h-8 items-center rounded-lg bg-red-600 px-3 text-xs font-medium text-white hover:bg-red-700 transition-colors duration-150 shrink-0 self-start sm:self-auto"
          >
            Resubmit documents
          </Link>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-3 rounded-lg bg-red-50 p-4 text-red-800 border border-red-200 text-sm font-medium">
          <AlertCircle className="h-4 w-4 text-red-600 shrink-0" strokeWidth={1.5} />
          <span>{error}</span>
        </div>
      )}

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-xl border border-border bg-card p-5 card-rest space-y-2">
          <p className="text-xs font-medium text-muted">Pending</p>
          <p className="font-mono text-2xl font-medium tabular-nums text-ink">
            {summary.pendingRequests || 0}
          </p>
          <p className="text-xs text-muted">Awaiting response</p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 card-rest space-y-2">
          <p className="text-xs font-medium text-muted">Active jobs</p>
          <p className="font-mono text-2xl font-medium tabular-nums text-ink">
            {summary.activeJobs || 0}
          </p>
          <p className="text-xs text-muted">Accepted &amp; in progress</p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 card-rest space-y-2">
          <p className="text-xs font-medium text-muted">Completed</p>
          <p className="font-mono text-2xl font-medium tabular-nums text-ink">
            {summary.completedJobs || 0}
          </p>
          <p className="text-xs text-muted">Finished jobs</p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 card-rest space-y-2">
          <p className="text-xs font-medium text-muted">Total earnings</p>
          <p className="font-mono text-2xl font-medium tabular-nums text-brand">
            {formatPrice(summary.totalEarnings || 0)}
          </p>
          <p className="text-xs text-muted">Revenue earned</p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 card-rest space-y-2 col-span-2 lg:col-span-1">
          <p className="text-xs font-medium text-muted">Rating</p>
          <p className="font-mono text-2xl font-medium tabular-nums text-ink flex items-baseline gap-1.5">
            <Star className="h-4 w-4 text-amber-500 fill-amber-500 self-center" strokeWidth={1.5} />
            <span>{formatRating(profile.rating)}</span>
            <span className="text-xs text-muted font-normal">/ 5</span>
          </p>
          <p className="font-mono text-xs tabular-nums text-muted">
            {profile.totalReviews || 0} reviews
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <AreaLineChart
            data={earningsTrend}
            title="Revenue & earnings trend"
            subtitle="Monthly payout earnings (NPR)"
            color="#0f766e"
            valuePrefix="Rs. "
            height={220}
          />
        </div>

        <div>
          <DonutChart
            data={jobBreakdown}
            title="Service requests status"
            subtitle="Job queue allocation"
            centerMetric={(summary.totalRequests || 0).toString()}
            centerLabel="Total requests"
          />
        </div>
      </div>

      {/* Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          to="/provider/availability"
          className="rounded-xl border border-border bg-card p-4 card-rest hover:border-border-strong transition-colors duration-150 flex items-center justify-between group"
        >
          <div>
            <p className="font-medium text-ink text-sm">Set working hours</p>
            <p className="text-xs text-muted mt-0.5">Configure weekly schedule &amp; block dates</p>
          </div>
          <ArrowRight className="h-4 w-4 text-muted group-hover:text-brand transition-colors duration-150" strokeWidth={1.5} />
        </Link>

        <Link
          to="/provider/services"
          className="rounded-xl border border-border bg-card p-4 card-rest hover:border-border-strong transition-colors duration-150 flex items-center justify-between group"
        >
          <div>
            <p className="font-medium text-ink text-sm">Manage services &amp; rates</p>
            <p className="text-xs text-muted mt-0.5">Add, edit pricing, or toggle services</p>
          </div>
          <ArrowRight className="h-4 w-4 text-muted group-hover:text-brand transition-colors duration-150" strokeWidth={1.5} />
        </Link>

        <Link
          to={`/providers/${profile.id}`}
          className="rounded-xl border border-border bg-card p-4 card-rest hover:border-border-strong transition-colors duration-150 flex items-center justify-between group"
        >
          <div>
            <p className="font-medium text-ink text-sm">View public profile</p>
            <p className="text-xs text-muted mt-0.5">Preview how customers see your page</p>
          </div>
          <ArrowRight className="h-4 w-4 text-muted group-hover:text-brand transition-colors duration-150" strokeWidth={1.5} />
        </Link>
      </div>

      {/* Incoming Requests Feed */}
      <div className="rounded-xl border border-border bg-card p-6 card-rest space-y-4">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h2 className="text-base font-medium text-ink">Recent customer requests</h2>
          <Link
            to="/provider/bookings"
            className="font-mono text-xs font-medium tabular-nums text-brand hover:underline"
          >
            View all ({summary.totalRequests || 0})
          </Link>
        </div>

        {recentBookings.length === 0 ? (
          <div className="py-8 text-center text-muted text-sm">
            No incoming booking requests yet.
          </div>
        ) : (
          <div className="divide-y divide-border">
            {recentBookings.map((booking) => (
              <div
                key={booking.id}
                className="py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-ink text-sm">{booking.service?.name}</p>
                    <span
                      className={`px-2 py-0.5 text-xs font-medium rounded-md border ${
                        statusStyles[booking.status] || 'bg-surface text-ink border-border'
                      }`}
                    >
                      {booking.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-xs text-muted flex flex-wrap items-center gap-2 tabular-nums">
                    <span>
                      {booking.customer?.name} ({booking.customer?.phone || 'No phone'})
                    </span>
                    <span>·</span>
                    <span className="font-mono">
                      {booking.bookingDate} ({booking.startTime}–{booking.endTime})
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-3 justify-between md:justify-end shrink-0">
                  <span className="font-mono font-medium tabular-nums text-ink text-sm">
                    {formatPrice(booking.price)}
                  </span>

                  <div className="flex items-center gap-2">
                    <Link
                      to={`/provider/bookings/${booking.id}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted hover:text-ink hover:bg-surface transition-colors duration-150"
                      title="View details"
                    >
                      <Eye className="h-4 w-4" strokeWidth={1.5} />
                    </Link>

                    {booking.status === 'PENDING' && (
                      <>
                        <button
                          type="button"
                          disabled={actionLoadingId === booking.id}
                          onClick={() => handleQuickStatus(booking.id, 'ACCEPTED')}
                          className="h-8 rounded-lg bg-brand px-3 text-xs font-medium text-[#fdfbf7] hover:bg-brand-dark transition-colors duration-150 disabled:opacity-50"
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          disabled={actionLoadingId === booking.id}
                          onClick={() => handleQuickStatus(booking.id, 'REJECTED')}
                          className="h-8 rounded-lg border border-red-200 bg-red-50 px-3 text-xs font-medium text-red-700 hover:bg-red-100 transition-colors duration-150 disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </>
                    )}

                    {booking.status === 'ACCEPTED' && (
                      <button
                        type="button"
                        disabled={actionLoadingId === booking.id}
                        onClick={() => handleQuickStatus(booking.id, 'IN_PROGRESS')}
                        className="h-8 rounded-lg bg-brand px-3 text-xs font-medium text-[#fdfbf7] hover:bg-brand-dark transition-colors duration-150 disabled:opacity-50"
                      >
                        Start work
                      </button>
                    )}

                    {booking.status === 'IN_PROGRESS' && (
                      <button
                        type="button"
                        disabled={actionLoadingId === booking.id}
                        onClick={() => handleQuickStatus(booking.id, 'COMPLETED')}
                        className="h-8 rounded-lg bg-brand px-3 text-xs font-medium text-[#fdfbf7] hover:bg-brand-dark transition-colors duration-150 disabled:opacity-50"
                      >
                        Complete
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
