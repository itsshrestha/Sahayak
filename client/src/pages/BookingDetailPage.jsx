import { useEffect, useState } from 'react';
import { useParams, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Calendar,
  Clock,
  MapPin,
  CheckCircle,
  XCircle,
  AlertCircle,
  ArrowLeft,
  User,
  Phone,
  Mail,
  FileText,
  DollarSign,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { getBooking, updateBookingStatus } from '../api/bookingApi';
import { useAuth } from '../contexts/AuthContext';
import { formatPrice } from '../utils/format';
import ReviewModal from '../components/ReviewModal';

const STEPS = [
  { status: 'PENDING', label: 'Requested' },
  { status: 'ACCEPTED', label: 'Accepted' },
  { status: 'IN_PROGRESS', label: 'In Progress' },
  { status: 'COMPLETED', label: 'Completed' },
];

export default function BookingDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState(location.state?.successMessage || '');

  const [updating, setUpdating] = useState(false);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelReasonInput, setCancelReasonInput] = useState('');
  const [reviewModalOpen, setReviewModalOpen] = useState(false);

  const isProvider = user?.role === 'PROVIDER' || user?.id === booking?.provider?.userId;
  const isCustomer = user?.id === booking?.customerId;

  useEffect(() => {
    fetchBookingDetail();
  }, [id]);

  async function fetchBookingDetail() {
    setLoading(true);
    setError('');

    try {
      const data = await getBooking(id);
      setBooking(data);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load booking details.');
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusChange(newStatus, cancelReason = undefined) {
    setUpdating(true);
    setError('');

    try {
      const updated = await updateBookingStatus(id, { status: newStatus, cancelReason });
      setBooking(updated);
      setSuccessMessage(`Booking status changed to ${newStatus.replace('_', ' ')}.`);
      setCancelModalOpen(false);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to update booking status.');
    } finally {
      setUpdating(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-brand border-t-transparent" />
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <p className="text-red-600 mb-4">{error || 'Booking not found.'}</p>
        <Link
          to={user?.role === 'PROVIDER' ? '/provider/bookings' : user?.role === 'ADMIN' ? '/admin/bookings' : '/bookings'}
          className="text-brand hover:underline font-medium"
        >
          ← Return to Bookings List
        </Link>
      </div>
    );
  }

  const currentStatus = booking.status;
  const isTerminal = ['CANCELLED', 'REJECTED'].includes(currentStatus);

  function getStepIndex(status) {
    return STEPS.findIndex((s) => s.status === status);
  }

  const activeStepIdx = getStepIndex(currentStatus);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Link
        to={user?.role === 'PROVIDER' ? '/provider/bookings' : user?.role === 'ADMIN' ? '/admin/bookings' : '/bookings'}
        className="inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-ink mb-6"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Bookings List
      </Link>

      {successMessage && (
        <div className="mb-6 flex items-center justify-between rounded-lg bg-emerald-50 p-4 text-emerald-800 border border-emerald-200 text-sm font-medium">
          <div className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0" />
            <span>{successMessage}</span>
          </div>
          <button onClick={() => setSuccessMessage('')} className="text-emerald-700 hover:text-emerald-900 text-xs">
            Dismiss
          </button>
        </div>
      )}

      {/* Header */}
      <div className="rounded-xl border border-border bg-card p-6 shadow-sm mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="text-xs font-semibold text-muted uppercase tracking-wider">Booking ID #{booking.id.slice(0, 8)}</span>
            <h1 className="text-2xl font-bold text-ink mt-1">{booking.service?.name}</h1>
            <p className="text-sm text-muted mt-0.5">{booking.service?.category?.name}</p>
          </div>

          <div className="text-left sm:text-right">
            <span className="text-2xl font-bold text-brand">{formatPrice(booking.price)}</span>
            <div className="mt-1">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border bg-surface text-ink border-border">
                {currentStatus.replace('_', ' ')}
              </span>
            </div>
          </div>
        </div>

        {/* Progress Tracker (if not cancelled/rejected) */}
        {!isTerminal ? (
          <div className="mt-8 pt-6 border-t border-border">
            <div className="flex items-center justify-between relative">
              <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-border -z-0 transform -translate-y-1/2" />
              {STEPS.map((step, idx) => {
                const isPassed = activeStepIdx >= idx;
                const isCurrent = activeStepIdx === idx;
                return (
                  <div key={step.status} className="relative z-10 flex flex-col items-center">
                    <div
                      className={`h-8 w-8 rounded-full flex items-center justify-center font-semibold text-xs transition-all ${
                        isCurrent
                          ? 'bg-brand text-white ring-4 ring-brand/20'
                          : isPassed
                          ? 'bg-brand text-white'
                          : 'bg-surface text-muted border border-border'
                      }`}
                    >
                      {isPassed ? <CheckCircle className="h-4 w-4" /> : idx + 1}
                    </div>
                    <span
                      className={`mt-2 text-xs font-medium ${
                        isCurrent ? 'text-brand font-bold' : isPassed ? 'text-ink' : 'text-muted'
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="mt-6 p-4 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-3">
            <XCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">This booking was {currentStatus.toLowerCase()}.</p>
              {booking.cancelReason && (
                <p className="text-xs text-red-700 mt-1">Reason: "{booking.cancelReason}"</p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left 2 Cols: Details */}
        <div className="md:col-span-2 space-y-6">
          {/* Schedule & Address */}
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm space-y-4">
            <h2 className="text-base font-semibold text-ink border-b border-border pb-3">Schedule & Location</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="flex items-start gap-3">
                <Calendar className="h-5 w-5 text-muted shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-muted font-medium">Date</p>
                  <p className="font-medium text-ink">
                    {new Date(booking.bookingDate).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-muted shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-muted font-medium">Time Window</p>
                  <p className="font-medium text-ink">
                    {booking.startTime} – {booking.endTime}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3 pt-2 text-sm border-t border-border">
              <MapPin className="h-5 w-5 text-muted shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-muted font-medium">Service Address</p>
                <p className="font-medium text-ink">{booking.location || 'Location provided during confirmation'}</p>
              </div>
            </div>

            {booking.customerNote && (
              <div className="flex items-start gap-3 pt-2 text-sm border-t border-border">
                <FileText className="h-5 w-5 text-muted shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-muted font-medium">Customer Notes</p>
                  <p className="text-ink mt-0.5 italic">"{booking.customerNote}"</p>
                </div>
              </div>
            )}
          </div>

          {/* Contact Details Card */}
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm space-y-4">
            <h2 className="text-base font-semibold text-ink border-b border-border pb-3">
              {isProvider ? 'Customer Contact Information' : 'Provider Information'}
            </h2>

            {isProvider ? (
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted" />
                  <span className="font-medium text-ink">{booking.customer?.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted" />
                  <a href={`mailto:${booking.customer?.email}`} className="text-brand hover:underline">
                    {booking.customer?.email}
                  </a>
                </div>
                {booking.customer?.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted" />
                    <a href={`tel:${booking.customer?.phone}`} className="text-brand hover:underline font-medium">
                      {booking.customer?.phone}
                    </a>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-brand/10 text-brand font-bold flex items-center justify-center">
                    {booking.provider?.businessName?.[0] || 'P'}
                  </div>
                  <div>
                    <p className="font-semibold text-ink">{booking.provider?.businessName}</p>
                    <p className="text-xs text-muted">{booking.provider?.user?.name}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <Mail className="h-4 w-4 text-muted" />
                  <a href={`mailto:${booking.provider?.user?.email}`} className="text-brand hover:underline">
                    {booking.provider?.user?.email}
                  </a>
                </div>
                {booking.provider?.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted" />
                    <a href={`tel:${booking.provider?.phone}`} className="text-brand hover:underline font-medium">
                      {booking.provider?.phone}
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Col: Actions */}
        <div className="space-y-6">
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm space-y-4">
            <h2 className="text-base font-semibold text-ink border-b border-border pb-3">Actions</h2>

            {/* Actions for Provider */}
            {isProvider && (
              <div className="space-y-3">
                {currentStatus === 'PENDING' && (
                  <>
                    <button
                      disabled={updating}
                      onClick={() => handleStatusChange('ACCEPTED')}
                      className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors disabled:opacity-50"
                    >
                      Accept Booking Request
                    </button>
                    <button
                      disabled={updating}
                      onClick={() => handleStatusChange('REJECTED')}
                      className="w-full rounded-lg border border-red-300 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100 transition-colors disabled:opacity-50"
                    >
                      Decline Request
                    </button>
                  </>
                )}

                {currentStatus === 'ACCEPTED' && (
                  <button
                    disabled={updating}
                    onClick={() => handleStatusChange('IN_PROGRESS')}
                    className="w-full rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-purple-700 transition-colors disabled:opacity-50"
                  >
                    Start Service Work
                  </button>
                )}

                {currentStatus === 'IN_PROGRESS' && (
                  <button
                    disabled={updating}
                    onClick={() => handleStatusChange('COMPLETED')}
                    className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors disabled:opacity-50"
                  >
                    Mark Job as Completed
                  </button>
                )}
              </div>
            )}

            {/* Actions for Customer */}
            {isCustomer && (
              <div className="space-y-3">
                {!isTerminal && currentStatus !== 'COMPLETED' && (
                  <button
                    disabled={updating}
                    onClick={() => setCancelModalOpen(true)}
                    className="w-full rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                  >
                    Cancel Booking Request
                  </button>
                )}

                {currentStatus === 'COMPLETED' && (
                  <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-3">
                    <p className="font-semibold text-xs text-emerald-900 flex items-center gap-1.5">
                      <CheckCircle className="h-4 w-4 text-emerald-600" /> Service Completed
                    </p>

                    {booking.review ? (
                      <div className="bg-card p-3 rounded-lg border border-emerald-200 space-y-1 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-ink">Your Review</span>
                          <span className="flex items-center gap-1 text-amber-500 font-semibold">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                            {booking.review.rating} / 5
                          </span>
                        </div>
                        {booking.review.comment && (
                          <p className="text-muted italic">"{booking.review.comment}"</p>
                        )}
                      </div>
                    ) : (
                      <button
                        onClick={() => setReviewModalOpen(true)}
                        className="w-full rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-semibold text-white hover:bg-amber-600 transition-colors shadow-xs flex items-center justify-center gap-1.5"
                      >
                        <Star className="h-4 w-4 fill-white" /> Write a Provider Review
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {isTerminal && (
              <p className="text-xs text-muted text-center italic">
                No further status changes permitted for this booking.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Cancel Modal */}
      {cancelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-xl bg-card border border-border p-6 shadow-xl space-y-4">
            <h3 className="text-lg font-bold text-ink">Cancel Booking</h3>
            <p className="text-sm text-muted">
              Are you sure you want to cancel this booking request? Please provide a reason below:
            </p>
            <textarea
              value={cancelReasonInput}
              onChange={(e) => setCancelReasonInput(e.target.value)}
              placeholder="e.g. Schedule changed, found alternative solution..."
              rows={3}
              className="w-full rounded-md border border-border p-3 text-sm text-ink bg-card focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
            />
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setCancelModalOpen(false)}
                className="rounded-md border border-border px-4 py-2 text-sm font-medium text-ink hover:bg-surface"
              >
                Go Back
              </button>
              <button
                disabled={updating}
                onClick={() => handleStatusChange('CANCELLED', cancelReasonInput)}
                className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {updating ? 'Cancelling...' : 'Confirm Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {reviewModalOpen && (
        <ReviewModal
          bookingId={booking.id}
          providerName={booking.provider?.businessName}
          onClose={() => setReviewModalOpen(false)}
          onSuccess={(newReview) => {
            setBooking((prev) => ({ ...prev, review: newReview }));
            setSuccessMessage('Thank you! Your review has been published.');
          }}
        />
      )}
    </div>
  );
}
