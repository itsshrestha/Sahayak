import { useEffect, useState } from 'react';
import { Search, RefreshCw, Eye, AlertCircle, X } from 'lucide-react';
import api from '../../api/axios';
import { formatPrice } from '../../utils/format';

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  useEffect(() => {
    fetchBookings();
  }, [statusFilter]);

  async function fetchBookings() {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ limit: 50 });
      if (statusFilter !== 'ALL') params.append('status', statusFilter);
      const res = await api.get(`/bookings?${params}`);
      const raw = res.data?.data;
      const list = Array.isArray(raw)
        ? raw
        : Array.isArray(raw?.data)
        ? raw.data
        : raw?.items || [];
      setBookings(list);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load platform bookings.');
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdateStatus(bookingId, newStatus) {
    setActionLoadingId(bookingId);
    try {
      await api.patch(`/bookings/${bookingId}/status`, { status: newStatus });
      fetchBookings();
      if (selectedBooking && selectedBooking.id === bookingId) {
        setSelectedBooking((prev) => (prev ? { ...prev, status: newStatus } : null));
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status.');
    } finally {
      setActionLoadingId(null);
    }
  }

  const statusColors = {
    PENDING: 'bg-amber-50 text-amber-800 border-amber-200',
    ACCEPTED: 'bg-brand-soft text-brand-dark border-brand/20',
    IN_PROGRESS: 'bg-surface text-ink border-border-strong',
    COMPLETED: 'bg-[#eef7f0] text-[#15803d] border-[#bbf7d0]',
    REJECTED: 'bg-red-50 text-red-800 border-red-200',
    CANCELLED: 'bg-surface text-muted border-border',
  };

  const safeBookings = Array.isArray(bookings) ? bookings : [];

  const filteredBookings = safeBookings.filter((b) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      b.service?.name?.toLowerCase().includes(q) ||
      b.customer?.fullName?.toLowerCase().includes(q) ||
      b.provider?.businessName?.toLowerCase().includes(q) ||
      b.location?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-medium text-ink">Platform bookings</h1>
          <p className="text-sm text-muted mt-1">
            Monitor and manage customer and provider service appointments.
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

      {error && (
        <div className="flex items-center gap-3 rounded-lg bg-red-50 p-4 text-red-800 border border-red-200 text-sm">
          <AlertCircle className="h-4 w-4 text-red-600 shrink-0" strokeWidth={1.5} />
          <span>{error}</span>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-border bg-card p-1">
          {['ALL', 'PENDING', 'ACCEPTED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors duration-150 ${
                statusFilter === st
                  ? 'bg-brand text-[#fdfbf7]'
                  : 'text-ink-secondary hover:text-ink hover:bg-surface'
              }`}
            >
              {st === 'ALL'
                ? 'All statuses'
                : st.charAt(0) + st.slice(1).toLowerCase().replace('_', ' ')}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted pointer-events-none"
            strokeWidth={1.5}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search booking, customer, provider"
            className="h-9 w-full rounded-lg border border-border-strong bg-card pl-9 pr-4 text-sm text-ink placeholder:text-muted focus:border-brand focus:outline-none"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-border bg-card card-rest">
        {loading ? (
          <div className="py-20 text-center">
            <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-brand border-t-transparent" />
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="py-16 text-center text-muted text-sm">
            No bookings found matching filter criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-surface/60 text-muted text-xs font-medium border-b border-border">
                <tr>
                  <th className="px-5 py-3">Service &amp; customer</th>
                  <th className="px-4 py-3">Provider</th>
                  <th className="px-4 py-3">Date &amp; schedule</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-surface/40 transition-colors duration-150">
                    <td className="px-5 py-3.5">
                      <div>
                        <p className="font-medium text-ink">{b.service?.name}</p>
                        <p className="text-muted text-xs mt-0.5">
                          Customer:{' '}
                          <span className="text-ink-secondary">
                            {b.customer?.fullName || b.customer?.name}
                          </span>
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-ink">{b.provider?.businessName}</p>
                      <p className="text-muted text-xs mt-0.5">{b.location || 'Nepal'}</p>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs tabular-nums">
                      <p className="text-ink">{new Date(b.bookingDate).toLocaleDateString()}</p>
                      <p className="text-muted mt-0.5">
                        {b.startTime}–{b.endTime}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 font-mono font-medium tabular-nums text-ink">
                      {formatPrice(b.price)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-md border ${
                          statusColors[b.status] || 'bg-surface text-ink border-border'
                        }`}
                      >
                        {b.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedBooking(b)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted hover:text-ink hover:bg-surface transition-colors duration-150"
                        title="View details"
                      >
                        <Eye className="h-4 w-4" strokeWidth={1.5} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <div className="w-full max-w-lg rounded-xl bg-card border border-border-strong p-6 popover-shadow space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-base font-semibold text-ink">Booking details</h3>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:text-ink hover:bg-surface transition-colors duration-150"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <span className="text-muted block text-xs">Service</span>
                <span className="font-medium text-ink">{selectedBooking.service?.name}</span>
              </div>

              <div className="grid grid-cols-2 gap-3 bg-surface p-3.5 rounded-lg border border-border text-xs">
                <div>
                  <span className="text-muted block font-medium">Customer</span>
                  <span className="font-medium text-ink mt-0.5 block">
                    {selectedBooking.customer?.fullName}
                  </span>
                  <p className="text-muted mt-0.5">{selectedBooking.customer?.email}</p>
                </div>
                <div>
                  <span className="text-muted block font-medium">Provider</span>
                  <span className="font-medium text-ink mt-0.5 block">
                    {selectedBooking.provider?.businessName}
                  </span>
                  <p className="font-mono tabular-nums text-muted mt-0.5">
                    {selectedBooking.provider?.phone}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between py-1">
                <span className="text-muted">Booking price</span>
                <span className="font-mono font-medium tabular-nums text-brand">
                  {formatPrice(selectedBooking.price)}
                </span>
              </div>

              <div className="flex items-center justify-between py-1">
                <span className="text-muted">Status</span>
                <span
                  className={`px-2.5 py-0.5 text-xs font-medium rounded-md border ${
                    statusColors[selectedBooking.status] || 'bg-surface border-border'
                  }`}
                >
                  {selectedBooking.status.replace('_', ' ')}
                </span>
              </div>

              {selectedBooking.customerNote && (
                <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg text-amber-900">
                  <span className="font-medium block text-xs">Customer note</span>
                  <p className="text-xs mt-1">{selectedBooking.customerNote}</p>
                </div>
              )}
            </div>

            <div className="border-t border-border pt-4 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-muted">Override status</span>
              <div className="flex items-center gap-2">
                {selectedBooking.status !== 'COMPLETED' && (
                  <button
                    type="button"
                    disabled={actionLoadingId === selectedBooking.id}
                    onClick={() => handleUpdateStatus(selectedBooking.id, 'COMPLETED')}
                    className="h-8 rounded-lg bg-brand px-3 text-xs font-medium text-[#fdfbf7] hover:bg-brand-dark disabled:opacity-50 transition-colors duration-150"
                  >
                    Mark complete
                  </button>
                )}
                {selectedBooking.status !== 'CANCELLED' &&
                  selectedBooking.status !== 'COMPLETED' && (
                    <button
                      type="button"
                      disabled={actionLoadingId === selectedBooking.id}
                      onClick={() => handleUpdateStatus(selectedBooking.id, 'CANCELLED')}
                      className="h-8 rounded-lg border border-red-200 bg-red-50 px-3 text-xs font-medium text-red-700 hover:bg-red-100 disabled:opacity-50 transition-colors duration-150"
                    >
                      Cancel booking
                    </button>
                  )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
