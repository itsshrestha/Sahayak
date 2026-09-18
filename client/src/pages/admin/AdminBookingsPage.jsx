import { useEffect, useState } from 'react';
import { CalendarDays, Search, RefreshCw, Eye, AlertCircle, Filter, CheckCircle, Clock } from 'lucide-react';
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
    PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
    ACCEPTED: 'bg-blue-50 text-blue-700 border-blue-200',
    IN_PROGRESS: 'bg-purple-50 text-purple-700 border-purple-200',
    COMPLETED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    REJECTED: 'bg-red-50 text-red-700 border-red-200',
    CANCELLED: 'bg-gray-100 text-gray-700 border-gray-200',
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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink flex items-center gap-2">
            <CalendarDays className="h-6 w-6 text-brand" /> Platform Bookings Queue
          </h1>
          <p className="text-sm text-muted mt-1">
            Monitor, inspect, and manage all customer & provider service appointments.
          </p>
        </div>

        <button
          onClick={fetchBookings}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-muted hover:text-ink hover:bg-surface transition-colors self-start sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-lg bg-red-50 p-4 text-red-800 border border-red-200 text-sm">
          <AlertCircle className="h-5 w-5 text-red-500 shrink-0" />
          {error}
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-border bg-card p-1">
          {['ALL', 'PENDING', 'ACCEPTED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                statusFilter === st
                  ? 'bg-brand text-white'
                  : 'text-muted hover:text-ink hover:bg-surface'
              }`}
            >
              {st === 'ALL' ? 'All Statuses' : st.replace('_', ' ')}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search booking, customer or provider…"
            className="w-full rounded-lg border border-border bg-card py-1.5 pl-9 pr-4 text-xs text-ink focus:border-brand focus:outline-none"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
        {loading ? (
          <div className="py-20 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-brand border-t-transparent" />
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="py-16 text-center text-muted text-sm">
            No bookings found matching filter criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-surface text-muted uppercase text-[10px] font-bold border-b border-border">
                <tr>
                  <th className="px-5 py-3">Service & Customer</th>
                  <th className="px-4 py-3">Provider</th>
                  <th className="px-4 py-3">Date & Schedule</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-surface/50 transition-colors">
                    <td className="px-5 py-3.5">
                      <div>
                        <p className="font-semibold text-ink text-sm">{b.service?.name}</p>
                        <p className="text-muted text-[11px]">
                          Customer: <span className="font-medium text-ink">{b.customer?.fullName || b.customer?.name}</span>
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-ink">{b.provider?.businessName}</p>
                      <p className="text-muted text-[11px]">{b.location || 'Nepal'}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-ink">
                        {new Date(b.bookingDate).toLocaleDateString()}
                      </p>
                      <p className="text-muted text-[11px]">{b.startTime} - {b.endTime}</p>
                    </td>
                    <td className="px-4 py-3.5 font-bold text-brand">{formatPrice(b.price)}</td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 text-[10px] font-bold rounded-full border ${
                          statusColors[b.status] || 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {b.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right space-x-2">
                      <button
                        onClick={() => setSelectedBooking(b)}
                        className="p-1.5 rounded-lg border border-border text-muted hover:text-ink hover:bg-surface transition-colors"
                        title="View Details"
                      >
                        <Eye className="h-4 w-4" />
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-xl bg-card border border-border p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-base font-bold text-ink">Booking Details</h3>
              <button
                onClick={() => setSelectedBooking(null)}
                className="text-xs text-muted hover:text-ink"
              >
                ✕ Close
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-muted block text-[11px]">Service</span>
                <span className="font-bold text-ink text-sm">{selectedBooking.service?.name}</span>
              </div>

              <div className="grid grid-cols-2 gap-3 bg-surface p-3 rounded-lg border border-border">
                <div>
                  <span className="text-muted block text-[10px] uppercase font-bold">Customer</span>
                  <span className="font-medium text-ink">{selectedBooking.customer?.fullName}</span>
                  <p className="text-muted text-[11px]">{selectedBooking.customer?.email}</p>
                </div>
                <div>
                  <span className="text-muted block text-[10px] uppercase font-bold">Provider</span>
                  <span className="font-medium text-ink">{selectedBooking.provider?.businessName}</span>
                  <p className="text-muted text-[11px]">{selectedBooking.provider?.phone}</p>
                </div>
              </div>

              <div className="flex items-center justify-between py-1">
                <span className="text-muted">Booking Price:</span>
                <span className="font-bold text-brand text-sm">{formatPrice(selectedBooking.price)}</span>
              </div>

              <div className="flex items-center justify-between py-1">
                <span className="text-muted">Current Status:</span>
                <span
                  className={`px-2.5 py-0.5 text-xs font-bold rounded-full border ${
                    statusColors[selectedBooking.status] || 'bg-gray-100'
                  }`}
                >
                  {selectedBooking.status}
                </span>
              </div>

              {selectedBooking.customerNote && (
                <div className="bg-amber-50 border border-amber-200 p-2.5 rounded-lg text-amber-900">
                  <span className="font-bold block text-[10px]">Customer Request Note:</span>
                  <p className="text-xs">{selectedBooking.customerNote}</p>
                </div>
              )}
            </div>

            {/* Admin Override Action */}
            <div className="border-t border-border pt-4 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-muted">Admin Override Status:</span>
              <div className="flex items-center gap-2">
                {selectedBooking.status !== 'COMPLETED' && (
                  <button
                    disabled={actionLoadingId === selectedBooking.id}
                    onClick={() => handleUpdateStatus(selectedBooking.id, 'COMPLETED')}
                    className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    Mark Complete
                  </button>
                )}
                {selectedBooking.status !== 'CANCELLED' && selectedBooking.status !== 'COMPLETED' && (
                  <button
                    disabled={actionLoadingId === selectedBooking.id}
                    onClick={() => handleUpdateStatus(selectedBooking.id, 'CANCELLED')}
                    className="rounded-md border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                  >
                    Cancel Booking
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
