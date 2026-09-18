import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Calendar, Clock, MapPin, CheckCircle, XCircle, AlertCircle, RefreshCw, Eye, User, Phone } from 'lucide-react';
import { getBookings, updateBookingStatus } from '../api/bookingApi';
import { useAuth } from '../contexts/AuthContext';
import { formatPrice } from '../utils/format';
import EmptyState from '../components/EmptyState';

const STATUS_TABS = [
  { key: 'ALL', label: 'All Bookings' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'ACCEPTED', label: 'Accepted' },
  { key: 'IN_PROGRESS', label: 'In Progress' },
  { key: 'COMPLETED', label: 'Completed' },
  { key: 'CANCELLED', label: 'Cancelled' },
];

export default function BookingsPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeTab = searchParams.get('status') || 'ALL';
  const page = parseInt(searchParams.get('page') || '1', 10);

  const [bookings, setBookings] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const isProvider = user?.role === 'PROVIDER';

  useEffect(() => {
    fetchBookings();
  }, [activeTab, page]);

  async function fetchBookings() {
    setLoading(true);
    setError('');

    try {
      const statusParam = activeTab === 'ALL' ? undefined : activeTab;
      const res = await getBookings({ status: statusParam, page, limit: 10 });
      setBookings(res.data || []);
      if (res.pagination) {
        setPagination(res.pagination);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  }

  function handleTabChange(tabKey) {
    const params = new URLSearchParams(searchParams);
    if (tabKey === 'ALL') {
      params.delete('status');
    } else {
      params.set('status', tabKey);
    }
    params.set('page', '1');
    setSearchParams(params);
  }

  async function handleQuickStatus(bookingId, newStatus) {
    setActionLoadingId(bookingId);
    try {
      await updateBookingStatus(bookingId, { status: newStatus });
      fetchBookings();
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Action failed.');
    } finally {
      setActionLoadingId(null);
    }
  }

  function getStatusBadge(status) {
    const styles = {
      PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
      ACCEPTED: 'bg-blue-50 text-blue-700 border-blue-200',
      IN_PROGRESS: 'bg-purple-50 text-purple-700 border-purple-200',
      COMPLETED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      REJECTED: 'bg-red-50 text-red-700 border-red-200',
      CANCELLED: 'bg-gray-100 text-gray-700 border-gray-200',
    };

    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
          styles[status] || 'bg-gray-100 text-gray-800'
        }`}
      >
        {status.replace('_', ' ')}
      </span>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-ink sm:text-3xl">
            {isProvider ? 'Received Booking Requests' : 'My Service Bookings'}
          </h1>
          <p className="text-sm text-muted mt-1">
            {isProvider
              ? 'Manage incoming customer bookings, accept requests, and track work progress.'
              : 'Track your requested service appointments and booking status.'}
          </p>
        </div>

        <button
          onClick={fetchBookings}
          className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-ink self-start sm:self-auto"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border overflow-x-auto no-scrollbar mb-6 gap-2">
        {STATUS_TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => handleTabChange(tab.key)}
              className={`whitespace-nowrap px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                isActive
                  ? 'border-brand text-brand'
                  : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {error && (
        <div className="mb-6 flex items-center gap-3 rounded-lg bg-red-50 p-4 text-red-800 border border-red-200 text-sm font-medium">
          <AlertCircle className="h-5 w-5 text-red-500 shrink-0" />
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-brand border-t-transparent" />
        </div>
      ) : bookings.length === 0 ? (
        <EmptyState
          title="No bookings found"
          description={
            activeTab === 'ALL'
              ? 'You have no bookings recorded yet.'
              : `No bookings matching status "${activeTab}".`
          }
          actionLabel={!isProvider ? 'Find Services & Book' : undefined}
          onAction={!isProvider ? () => window.location.href = '/services' : undefined}
        />
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const dateFormatted = new Date(booking.bookingDate).toLocaleDateString('en-US', {
              weekday: 'short',
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            });

            const otherPartyName = isProvider
              ? booking.customer?.name
              : booking.provider?.businessName || booking.provider?.user?.name;

            const otherPartyPhone = isProvider ? booking.customer?.phone : booking.provider?.phone;

            return (
              <div
                key={booking.id}
                className="rounded-xl border border-border bg-card p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col md:flex-row md:items-center md:justify-between gap-4"
              >
                {/* Info side */}
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="font-bold text-ink text-base">
                      {booking.service?.name}
                    </h3>
                    {getStatusBadge(booking.status)}
                  </div>

                  <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-muted">
                    <span className="flex items-center gap-1 font-medium text-ink">
                      <User className="h-3.5 w-3.5 text-muted" /> {isProvider ? 'Customer:' : 'Provider:'} {otherPartyName}
                    </span>
                    {otherPartyPhone && (
                      <span className="flex items-center gap-1">
                        <Phone className="h-3.5 w-3.5" /> {otherPartyPhone}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" /> {dateFormatted}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> {booking.startTime} - {booking.endTime}
                    </span>
                  </div>

                  {booking.location && (
                    <p className="text-xs text-muted flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 shrink-0" /> {booking.location}
                    </p>
                  )}
                </div>

                {/* Price & actions side */}
                <div className="flex flex-row md:flex-col items-center md:items-end justify-between border-t md:border-t-0 pt-3 md:pt-0 border-border shrink-0 gap-3">
                  <span className="text-lg font-bold text-ink">
                    {formatPrice(booking.price)}
                  </span>

                  <div className="flex items-center gap-2">
                    <Link
                      to={isProvider ? `/provider/bookings/${booking.id}` : user?.role === 'ADMIN' ? `/admin/bookings/${booking.id}` : `/bookings/${booking.id}`}
                      className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-xs font-medium text-ink hover:bg-surface transition-colors"
                    >
                      <Eye className="h-3.5 w-3.5" /> Details
                    </Link>

                    {/* Quick action buttons based on status */}
                    {isProvider && booking.status === 'PENDING' && (
                      <>
                        <button
                          disabled={actionLoadingId === booking.id}
                          onClick={() => handleQuickStatus(booking.id, 'ACCEPTED')}
                          className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors disabled:opacity-50"
                        >
                          Accept
                        </button>
                        <button
                          disabled={actionLoadingId === booking.id}
                          onClick={() => handleQuickStatus(booking.id, 'REJECTED')}
                          className="rounded-md border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </>
                    )}

                    {isProvider && booking.status === 'ACCEPTED' && (
                      <button
                        disabled={actionLoadingId === booking.id}
                        onClick={() => handleQuickStatus(booking.id, 'IN_PROGRESS')}
                        className="rounded-md bg-purple-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-purple-700 transition-colors disabled:opacity-50"
                      >
                        Start Work
                      </button>
                    )}

                    {isProvider && booking.status === 'IN_PROGRESS' && (
                      <button
                        disabled={actionLoadingId === booking.id}
                        onClick={() => handleQuickStatus(booking.id, 'COMPLETED')}
                        className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors disabled:opacity-50"
                      >
                        Mark Completed
                      </button>
                    )}

                    {!isProvider && (booking.status === 'PENDING' || booking.status === 'ACCEPTED') && (
                      <button
                        disabled={actionLoadingId === booking.id}
                        onClick={() => {
                          const reason = prompt('Reason for cancellation (optional):');
                          if (reason !== null) {
                            handleQuickStatus(booking.id, 'CANCELLED');
                          }
                        }}
                        className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
                      >
                        Cancel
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
  );
}
