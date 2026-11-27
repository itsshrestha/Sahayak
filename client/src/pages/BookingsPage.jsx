import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Calendar, Clock, MapPin, AlertCircle, RefreshCw, Eye, User, Phone } from 'lucide-react';
import { getBookings, updateBookingStatus } from '../api/bookingApi';
import { useAuth } from '../contexts/AuthContext';
import { formatPrice } from '../utils/format';
import EmptyState from '../components/EmptyState';

const STATUS_TABS = [
  { key: 'ALL', label: 'All bookings' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'ACCEPTED', label: 'Accepted' },
  { key: 'IN_PROGRESS', label: 'In progress' },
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
      PENDING: 'bg-amber-50 text-amber-800 border-amber-200',
      ACCEPTED: 'bg-brand-soft text-brand-dark border-brand/20',
      IN_PROGRESS: 'bg-surface text-ink border-border-strong',
      COMPLETED: 'bg-[#eef7f0] text-[#15803d] border-[#bbf7d0]',
      REJECTED: 'bg-red-50 text-red-800 border-red-200',
      CANCELLED: 'bg-surface text-muted border-border',
    };

    return (
      <span
        className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${styles[status] || 'bg-surface text-ink border-border'
          }`}
      >
        {status.replace('_', ' ')}
      </span>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-medium text-ink">
            {isProvider ? 'Booking requests' : 'My bookings'}
          </h1>
          <p className="text-sm text-muted mt-1">
            {isProvider
              ? 'Manage incoming customer bookings, accept requests, and track progress.'
              : 'Track your requested service appointments and booking status.'}
          </p>
        </div>

        <button
          type="button"
          onClick={fetchBookings}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-strong bg-card px-3 text-xs font-medium text-ink-secondary hover:text-ink hover:bg-surface transition-colors duration-150 self-start sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} strokeWidth={1.5} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border overflow-x-auto no-scrollbar mb-6 gap-2">
        {STATUS_TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => handleTabChange(tab.key)}
              className={`whitespace-nowrap px-4 py-2.5 text-sm font-medium border-b-2 transition-colors duration-150 ${isActive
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
          <AlertCircle className="h-4 w-4 text-red-600 shrink-0" strokeWidth={1.5} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center">
          <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-brand border-t-transparent" />
        </div>
      ) : bookings.length === 0 ? (
        <EmptyState
          title="No bookings found"
          description={
            activeTab === 'ALL'
              ? 'You have no bookings recorded yet.'
              : `No bookings matching status "${activeTab.replace('_', ' ').toLowerCase()}".`
          }
          action={
            !isProvider ? (
              <Link
                to="/services"
                className="inline-flex h-9 items-center rounded-lg bg-brand px-4 text-sm font-medium text-[#fdfbf7] hover:bg-brand-dark transition-colors duration-150"
              >
                Find services
              </Link>
            ) : undefined
          }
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
                className="rounded-xl border border-border bg-card p-5 card-rest hover:border-border-strong transition-colors duration-150 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-medium text-ink text-base">{booking.service?.name}</h3>
                    {getStatusBadge(booking.status)}
                  </div>

                  <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-muted">
                    <span className="flex items-center gap-1.5 font-medium text-ink-secondary">
                      <User className="h-3.5 w-3.5 text-muted" strokeWidth={1.5} />
                      {isProvider ? 'Customer:' : 'Provider:'} {otherPartyName}
                    </span>
                    {otherPartyPhone && (
                      <span className="flex items-center gap-1.5 font-mono tabular-nums">
                        <Phone className="h-3.5 w-3.5" strokeWidth={1.5} /> {otherPartyPhone}
                      </span>
                    )}
                    <span className="flex items-center gap-1.5 font-mono tabular-nums">
                      <Calendar className="h-3.5 w-3.5" strokeWidth={1.5} /> {dateFormatted}
                    </span>
                    <span className="flex items-center gap-1.5 font-mono tabular-nums">
                      <Clock className="h-3.5 w-3.5" strokeWidth={1.5} /> {booking.startTime}–
                      {booking.endTime}
                    </span>
                  </div>

                  {booking.location && (
                    <p className="text-xs text-muted flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                      <span>{booking.location}</span>
                    </p>
                  )}
                </div>

                <div className="flex flex-row md:flex-col items-center md:items-end justify-between border-t md:border-t-0 pt-3 md:pt-0 border-border shrink-0 gap-3">
                  <span className="font-mono text-base font-medium tabular-nums text-ink">
                    {formatPrice(booking.price)}
                  </span>

                  <div className="flex items-center gap-2">
                    <Link
                      to={
                        isProvider
                          ? `/provider/bookings/${booking.id}`
                          : user?.role === 'ADMIN'
                            ? `/admin/bookings/${booking.id}`
                            : `/bookings/${booking.id}`
                      }
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3 text-xs font-medium text-ink hover:bg-canvas transition-colors duration-150"
                    >
                      <Eye className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>Details</span>
                    </Link>

                    {isProvider && booking.status === 'PENDING' && (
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

                    {isProvider && booking.status === 'ACCEPTED' && (
                      <button
                        type="button"
                        disabled={actionLoadingId === booking.id}
                        onClick={() => handleQuickStatus(booking.id, 'IN_PROGRESS')}
                        className="h-8 rounded-lg bg-brand px-3 text-xs font-medium text-[#fdfbf7] hover:bg-brand-dark transition-colors duration-150 disabled:opacity-50"
                      >
                        Start work
                      </button>
                    )}

                    {isProvider && booking.status === 'IN_PROGRESS' && (
                      <button
                        type="button"
                        disabled={actionLoadingId === booking.id}
                        onClick={() => handleQuickStatus(booking.id, 'COMPLETED')}
                        className="h-8 rounded-lg bg-brand px-3 text-xs font-medium text-[#fdfbf7] hover:bg-brand-dark transition-colors duration-150 disabled:opacity-50"
                      >
                        Mark completed
                      </button>
                    )}

                    {!isProvider &&
                      (booking.status === 'PENDING' || booking.status === 'ACCEPTED') && (
                        <button
                          type="button"
                          disabled={actionLoadingId === booking.id}
                          onClick={() => {
                            const reason = prompt('Reason for cancellation (optional):');
                            if (reason !== null) {
                              handleQuickStatus(booking.id, 'CANCELLED');
                            }
                          }}
                          className="h-8 rounded-lg border border-border-strong bg-card px-3 text-xs font-medium text-ink-secondary hover:text-ink hover:bg-surface transition-colors duration-150 disabled:opacity-50"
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
