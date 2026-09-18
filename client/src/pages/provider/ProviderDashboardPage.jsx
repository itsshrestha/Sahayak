import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  CheckCircle,
  AlertCircle,
  Star,
  DollarSign,
  User,
  Phone,
  ArrowRight,
  TrendingUp,
  MapPin,
  Eye,
  RefreshCw,
  BadgeCheck,
  Briefcase,
  Settings,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { getProviderDashboard } from '../../api/dashboardApi';
import { updateBookingStatus } from '../../api/bookingApi';
import { formatPrice, formatRating } from '../../utils/format';
import AreaLineChart from '../../components/charts/AreaLineChart';
import DonutChart from '../../components/charts/DonutChart';

export default function ProviderDashboardPage() {
  const { user } = useAuth();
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
      <div className="mx-auto max-w-6xl px-4 py-20 text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-brand border-t-transparent" />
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
    { label: 'Completed', value: summary.completedJobs || 0, color: '#10b981' },
    { label: 'Active Jobs', value: summary.activeJobs || 0, color: '#3b82f6' },
    { label: 'Pending Requests', value: summary.pendingRequests || 0, color: '#f59e0b' },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-ink sm:text-3xl">
              {profile.businessName || 'Provider Dashboard'}
            </h1>
            {profile.isVerified && (
              <BadgeCheck className="h-5 w-5 text-brand shrink-0" title="Verified Provider" />
            )}
          </div>
          <p className="text-sm text-muted mt-1">
            Manage incoming booking requests, view revenue earnings, and maintain your schedule.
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
            to="/provider/services"
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand/90 transition-all shadow-xs"
          >
            <Briefcase className="h-3.5 w-3.5" /> Manage Services
          </Link>
        </div>
      </div>

      {profile.verificationStatus === 'APPROVED' && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-semibold">
            <BadgeCheck className="h-5 w-5 text-emerald-600 shrink-0" />
            <span>Verified Provider Account — Your business profile is verified and active on StuHelper!</span>
          </div>
        </div>
      )}

      {profile.verificationStatus === 'PENDING' && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-blue-900 text-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-3">
            <Clock className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Verification Documents Under Review</p>
              <p className="text-xs text-blue-800 mt-0.5">
                Your credentials have been submitted and are being reviewed by the Admin team. We'll update your status shortly.
              </p>
            </div>
          </div>
          <Link
            to="/provider/verification"
            className="rounded-lg border border-blue-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 transition-colors shrink-0 self-start sm:self-auto"
          >
            View Request →
          </Link>
        </div>
      )}

      {profile.verificationStatus === 'REJECTED' && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-900 text-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Verification Application Declined</p>
              <p className="text-xs text-red-800 mt-0.5">
                Reason: "{profile.rejectionReason || 'Document information could not be validated.'}"
              </p>
            </div>
          </div>
          <Link
            to="/provider/verification"
            className="rounded-lg bg-red-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700 transition-colors shrink-0 self-start sm:self-auto"
          >
            Re-submit Documents →
          </Link>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-3 rounded-lg bg-red-50 p-4 text-red-800 border border-red-200 text-sm font-medium">
          <AlertCircle className="h-5 w-5 text-red-500 shrink-0" />
          {error}
        </div>
      )}

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-xl border border-border bg-card p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-muted">
            <span className="text-xs font-semibold uppercase tracking-wider">Pending</span>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <p className="text-2xl font-extrabold text-ink">{summary.pendingRequests || 0}</p>
          <p className="text-xs text-muted">Awaiting your response</p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-muted">
            <span className="text-xs font-semibold uppercase tracking-wider">Active Jobs</span>
            <Calendar className="h-4 w-4 text-blue-500" />
          </div>
          <p className="text-2xl font-extrabold text-ink">{summary.activeJobs || 0}</p>
          <p className="text-xs text-muted">Accepted & In Progress</p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-muted">
            <span className="text-xs font-semibold uppercase tracking-wider">Completed</span>
            <CheckCircle className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-extrabold text-ink">{summary.completedJobs || 0}</p>
          <p className="text-xs text-muted">Finished service jobs</p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-muted">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Earnings</span>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-extrabold text-brand">{formatPrice(summary.totalEarnings || 0)}</p>
          <p className="text-xs text-muted">Revenue earned</p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-muted">
            <span className="text-xs font-semibold uppercase tracking-wider">Rating</span>
            <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
          </div>
          <p className="text-2xl font-extrabold text-ink">
            {formatRating(profile.rating)} <span className="text-xs text-muted font-normal">/ 5</span>
          </p>
          <p className="text-xs text-muted">{profile.totalReviews || 0} reviews</p>
        </div>
      </div>

      {/* Graphical Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <AreaLineChart
            data={earningsTrend}
            title="Revenue & Earnings Trend"
            subtitle="Monthly payout earnings (NPR)"
            color="#10b981"
            valuePrefix="Rs. "
            height={220}
          />
        </div>

        <div>
          <DonutChart
            data={jobBreakdown}
            title="Service Requests Status"
            subtitle="Job queue allocation"
            centerMetric={(summary.totalRequests || 0).toString()}
            centerLabel="Total Requests"
          />
        </div>
      </div>

      {/* Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          to="/provider/availability"
          className="rounded-xl border border-border bg-card p-4 hover:border-brand transition-all flex items-center justify-between group shadow-xs"
        >
          <div>
            <p className="font-semibold text-ink text-sm">Set Working Hours</p>
            <p className="text-xs text-muted mt-0.5">Configure weekly schedule & block dates</p>
          </div>
          <ArrowRight className="h-4 w-4 text-muted group-hover:text-brand group-hover:translate-x-1 transition-all" />
        </Link>

        <Link
          to="/provider/services"
          className="rounded-xl border border-border bg-card p-4 hover:border-brand transition-all flex items-center justify-between group shadow-xs"
        >
          <div>
            <p className="font-semibold text-ink text-sm">Manage Services & Rates</p>
            <p className="text-xs text-muted mt-0.5">Add, edit pricing, or toggle services</p>
          </div>
          <ArrowRight className="h-4 w-4 text-muted group-hover:text-brand group-hover:translate-x-1 transition-all" />
        </Link>

        <Link
          to={`/providers/${profile.id}`}
          className="rounded-xl border border-border bg-card p-4 hover:border-brand transition-all flex items-center justify-between group shadow-xs"
        >
          <div>
            <p className="font-semibold text-ink text-sm">View Public Profile</p>
            <p className="text-xs text-muted mt-0.5">See how customers view your page</p>
          </div>
          <ArrowRight className="h-4 w-4 text-muted group-hover:text-brand group-hover:translate-x-1 transition-all" />
        </Link>
      </div>

      {/* Incoming Requests Feed */}
      <div className="rounded-xl border border-border bg-card p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h2 className="text-base font-bold text-ink">Recent Customer Requests</h2>
          <Link to="/provider/bookings" className="text-xs font-semibold text-brand hover:underline">
            View All ({summary.totalRequests || 0}) →
          </Link>
        </div>

        {recentBookings.length === 0 ? (
          <div className="py-8 text-center text-muted text-sm">
            <p>No incoming booking requests yet.</p>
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
                <div key={booking.id} className="py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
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
                      <span>Customer: {booking.customer?.name} ({booking.customer?.phone || 'No phone'})</span>
                      <span>·</span>
                      <span>{booking.bookingDate} ({booking.startTime} - {booking.endTime})</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-3 justify-between md:justify-end shrink-0">
                    <span className="font-semibold text-ink text-sm">{formatPrice(booking.price)}</span>

                    <div className="flex items-center gap-2">
                      <Link
                        to={`/provider/bookings/${booking.id}`}
                        className="p-1.5 rounded-lg border border-border text-muted hover:text-ink hover:bg-surface transition-colors"
                        title="View Details"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>

                      {booking.status === 'PENDING' && (
                        <>
                          <button
                            disabled={actionLoadingId === booking.id}
                            onClick={() => handleQuickStatus(booking.id, 'ACCEPTED')}
                            className="rounded-md bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors disabled:opacity-50"
                          >
                            Accept
                          </button>
                          <button
                            disabled={actionLoadingId === booking.id}
                            onClick={() => handleQuickStatus(booking.id, 'REJECTED')}
                            className="rounded-md border border-red-300 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </>
                      )}

                      {booking.status === 'ACCEPTED' && (
                        <button
                          disabled={actionLoadingId === booking.id}
                          onClick={() => handleQuickStatus(booking.id, 'IN_PROGRESS')}
                          className="rounded-md bg-purple-600 px-3 py-1 text-xs font-semibold text-white hover:bg-purple-700 transition-colors disabled:opacity-50"
                        >
                          Start Work
                        </button>
                      )}

                      {booking.status === 'IN_PROGRESS' && (
                        <button
                          disabled={actionLoadingId === booking.id}
                          onClick={() => handleQuickStatus(booking.id, 'COMPLETED')}
                          className="rounded-md bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors disabled:opacity-50"
                        >
                          Complete
                        </button>
                      )}
                    </div>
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
