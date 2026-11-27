import { useEffect, useState } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import {
  Calendar,
  Clock,
  MapPin,
  CheckCircle,
  XCircle,
  ArrowLeft,
  User,
  Phone,
  Mail,
  FileText,
  Star,
} from 'lucide-react';
import { getBooking, updateBookingStatus } from '../api/bookingApi';
import { useAuth } from '../contexts/AuthContext';
import { formatPrice } from '../utils/format';
import ReviewModal from '../components/ReviewModal';

const STEPS = [
  { status: 'PENDING', label: 'Requested' },
  { status: 'ACCEPTED', label: 'Accepted' },
  { status: 'IN_PROGRESS', label: 'In progress' },
  { status: 'COMPLETED', label: 'Completed' },
];

export default function BookingDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const location = useLocation();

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
      setSuccessMessage(`Booking status changed to ${newStatus.replace('_', ' ').toLowerCase()}.`);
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
        <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-brand border-t-transparent" />
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <p className="text-red-700 mb-4">{error || 'Booking not found.'}</p>
        <Link
          to={
            user?.role === 'PROVIDER'
              ? '/provider/bookings'
              : user?.role === 'ADMIN'
                ? '/admin/bookings'
                : '/bookings'
          }
          className="text-brand hover:underline font-medium text-sm"
        >
          Return to bookings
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

  const backHref =
    user?.role === 'PROVIDER'
      ? '/provider/bookings'
      : user?.role === 'ADMIN'
        ? '/admin/bookings'
        : '/bookings';

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-8">
      <Link
        to={backHref}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary hover:text-ink mb-6 transition-colors duration-150"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
        <span>Back to bookings</span>
      </Link>

      {successMessage && (
        <div className="mb-6 flex items-center justify-between rounded-lg bg-[#eef7f0] p-4 text-[#15803d] border border-[#bbf7d0] text-sm font-medium">
          <div className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4 shrink-0" strokeWidth={1.5} />
            <span>{successMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessMessage('')}
            className="text-xs font-medium hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Header */}
      <div className="rounded-xl border border-border bg-card p-6 card-rest mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="font-mono text-xs text-muted tabular-nums">
              Booking #{booking.id.slice(0, 8)}
            </span>
            <h1 className="text-2xl font-medium text-ink mt-1">{booking.service?.name}</h1>
            <p className="text-sm text-muted mt-0.5">{booking.service?.category?.name}</p>
          </div>

          <div className="text-left sm:text-right">
            <span className="font-mono text-2xl font-medium tabular-nums text-brand">
              {formatPrice(booking.price)}
            </span>
            <div className="mt-1.5">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border bg-surface text-ink border-border">
                {currentStatus.replace('_', ' ')}
              </span>
            </div>
          </div>
        </div>

        {/* Progress Tracker */}
        {!isTerminal ? (
          <div className="mt-8 pt-6 border-t border-border">
            <div className="flex items-center justify-between relative">
              <div className="absolute top-4 left-4 right-4 h-px bg-border z-0" />
              {STEPS.map((step, idx) => {
                const isPassed = activeStepIdx >= idx;
                const isCurrent = activeStepIdx === idx;
                return (
                  <div key={step.status} className="relative z-10 flex flex-col items-center">
                    <div
                      className={`h-8 w-8 rounded-lg flex items-center justify-center font-mono text-xs font-medium transition-colors duration-150 ${isCurrent
                        ? 'bg-brand text-[#fdfbf7] ring-4 ring-brand/15'
                        : isPassed
                          ? 'bg-brand text-[#fdfbf7]'
                          : 'bg-surface text-muted border border-border-strong'
                        }`}
                    >
                      {isPassed ? <CheckCircle className="h-4 w-4" strokeWidth={1.5} /> : idx + 1}
                    </div>
                    <span
                      className={`mt-2 text-xs font-medium ${isCurrent ? 'text-brand' : isPassed ? 'text-ink' : 'text-muted'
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
            <XCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" strokeWidth={1.5} />
            <div>
              <p className="font-medium">This booking was {currentStatus.toLowerCase()}.</p>
              {booking.cancelReason && (
                <p className="text-xs text-red-700 mt-1">Reason: {booking.cancelReason}</p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <div className="rounded-xl border border-border bg-card p-6 card-rest space-y-4">
            <h2 className="text-base font-medium text-ink border-b border-border pb-3">
              Schedule &amp; location
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="flex items-start gap-3">
                <Calendar className="h-4 w-4 text-muted shrink-0 mt-0.5" strokeWidth={1.5} />
                <div>
                  <p className="text-xs text-muted">Date</p>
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
                <Clock className="h-4 w-4 text-muted shrink-0 mt-0.5" strokeWidth={1.5} />
                <div>
                  <p className="text-xs text-muted">Time window</p>
                  <p className="font-mono font-medium tabular-nums text-ink">
                    {booking.startTime}–{booking.endTime}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3 pt-3 text-sm border-t border-border">
              <MapPin className="h-4 w-4 text-muted shrink-0 mt-0.5" strokeWidth={1.5} />
              <div>
                <p className="text-xs text-muted">Service address</p>
                <p className="font-medium text-ink">
                  {booking.location || 'Provided during confirmation'}
                </p>
              </div>
            </div>

            {booking.customerNote && (
              <div className="flex items-start gap-3 pt-3 text-sm border-t border-border">
                <FileText className="h-4 w-4 text-muted shrink-0 mt-0.5" strokeWidth={1.5} />
                <div>
                  <p className="text-xs text-muted">Customer notes</p>
                  <p className="text-ink-secondary mt-0.5">{booking.customerNote}</p>
                </div>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-border bg-card p-6 card-rest space-y-4">
            <h2 className="text-base font-medium text-ink border-b border-border pb-3">
              {isProvider ? 'Customer contact' : 'Provider information'}
            </h2>

            {isProvider ? (
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-2.5">
                  <User className="h-4 w-4 text-muted" strokeWidth={1.5} />
                  <span className="font-medium text-ink">{booking.customer?.name}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-muted" strokeWidth={1.5} />
                  <a href={`mailto:${booking.customer?.email}`} className="text-brand hover:underline">
                    {booking.customer?.email}
                  </a>
                </div>
                {booking.customer?.phone && (
                  <div className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 text-muted" strokeWidth={1.5} />
                    <a
                      href={`tel:${booking.customer?.phone}`}
                      className="font-mono tabular-nums text-brand hover:underline font-medium"
                    >
                      {booking.customer?.phone}
                    </a>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg border border-border bg-surface text-ink font-mono font-medium text-xs flex items-center justify-center">
                    {(booking.provider?.businessName || 'P').slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium text-ink">{booking.provider?.businessName}</p>
                    <p className="text-xs text-muted">{booking.provider?.user?.name}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 pt-2">
                  <Mail className="h-4 w-4 text-muted" strokeWidth={1.5} />
                  <a
                    href={`mailto:${booking.provider?.user?.email}`}
                    className="text-brand hover:underline"
                  >
                    {booking.provider?.user?.email}
                  </a>
                </div>
                {booking.provider?.phone && (
                  <div className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 text-muted" strokeWidth={1.5} />
                    <a
                      href={`tel:${booking.provider?.phone}`}
                      className="font-mono tabular-nums text-brand hover:underline font-medium"
                    >
                      {booking.provider?.phone}
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-6">
          <div className="rounded-xl border border-border bg-card p-6 card-rest space-y-4">
            <h2 className="text-base font-medium text-ink border-b border-border pb-3">
              Actions
            </h2>

            {isProvider && (
              <div className="space-y-2.5">
                {currentStatus === 'PENDING' && (
                  <>
                    <button
                      type="button"
                      disabled={updating}
                      onClick={() => handleStatusChange('ACCEPTED')}
                      className="h-10 w-full rounded-lg bg-brand px-4 text-sm font-medium text-[#fdfbf7] hover:bg-brand-dark transition-colors duration-150 disabled:opacity-50"
                    >
                      Accept request
                    </button>
                    <button
                      type="button"
                      disabled={updating}
                      onClick={() => handleStatusChange('REJECTED')}
                      className="h-10 w-full rounded-lg border border-red-200 bg-red-50 px-4 text-sm font-medium text-red-700 hover:bg-red-100 transition-colors duration-150 disabled:opacity-50"
                    >
                      Decline request
                    </button>
                  </>
                )}

                {currentStatus === 'ACCEPTED' && (
                  <button
                    type="button"
                    disabled={updating}
                    onClick={() => handleStatusChange('IN_PROGRESS')}
                    className="h-10 w-full rounded-lg bg-brand px-4 text-sm font-medium text-[#fdfbf7] hover:bg-brand-dark transition-colors duration-150 disabled:opacity-50"
                  >
                    Start service work
                  </button>
                )}

                {currentStatus === 'IN_PROGRESS' && (
                  <button
                    type="button"
                    disabled={updating}
                    onClick={() => handleStatusChange('COMPLETED')}
                    className="h-10 w-full rounded-lg bg-brand px-4 text-sm font-medium text-[#fdfbf7] hover:bg-brand-dark transition-colors duration-150 disabled:opacity-50"
                  >
                    Mark job completed
                  </button>
                )}
              </div>
            )}

            {isCustomer && (
              <div className="space-y-3">
                {!isTerminal && currentStatus !== 'COMPLETED' && (
                  <button
                    type="button"
                    disabled={updating}
                    onClick={() => setCancelModalOpen(true)}
                    className="h-10 w-full rounded-lg border border-border-strong bg-card px-4 text-sm font-medium text-red-700 hover:bg-red-50 transition-colors duration-150 disabled:opacity-50"
                  >
                    Cancel booking
                  </button>
                )}

                {currentStatus === 'COMPLETED' && (
                  <div className="p-4 bg-[#eef7f0] border border-[#bbf7d0] rounded-xl space-y-3">
                    <p className="font-medium text-xs text-[#15803d] flex items-center gap-1.5">
                      <CheckCircle className="h-4 w-4" strokeWidth={1.5} />
                      <span>Service completed</span>
                    </p>

                    {booking.review ? (
                      <div className="bg-card p-3 rounded-lg border border-border space-y-1.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-ink">Your review</span>
                          <span className="inline-flex items-center gap-1 font-mono font-medium tabular-nums text-amber-700">
                            <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" strokeWidth={1.5} />
                            {booking.review.rating} / 5
                          </span>
                        </div>
                        {booking.review.comment && (
                          <p className="text-ink-secondary">{booking.review.comment}</p>
                        )}
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setReviewModalOpen(true)}
                        className="h-9 w-full rounded-lg bg-brand px-4 text-xs font-medium text-[#fdfbf7] hover:bg-brand-dark transition-colors duration-150 flex items-center justify-center gap-1.5"
                      >
                        <Star className="h-3.5 w-3.5" strokeWidth={1.5} />
                        <span>Write a review</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {isTerminal && (
              <p className="text-xs text-muted text-center">
                No further status changes allowed for this booking.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Cancel Modal */}
      {cancelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-card border border-border-strong p-6 popover-shadow space-y-4">
            <h3 className="text-base font-semibold text-ink">Cancel booking</h3>
            <p className="text-sm text-ink-secondary">
              Confirm cancellation and optionally provide a reason.
            </p>
            <textarea
              value={cancelReasonInput}
              onChange={(e) => setCancelReasonInput(e.target.value)}
              placeholder="Schedule changed or no longer needed"
              rows={3}
              className="w-full rounded-lg border border-border-strong p-3 text-sm text-ink bg-card placeholder:text-muted focus:border-brand focus:outline-none"
            />
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCancelModalOpen(false)}
                className="h-9 rounded-lg border border-border-strong bg-surface px-4 text-sm font-medium text-ink hover:bg-canvas transition-colors duration-150"
              >
                Go back
              </button>
              <button
                type="button"
                disabled={updating}
                onClick={() => handleStatusChange('CANCELLED', cancelReasonInput)}
                className="h-9 rounded-lg bg-red-600 px-4 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50 transition-colors duration-150"
              >
                {updating ? 'Cancelling…' : 'Confirm cancel'}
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
            setSuccessMessage('Your review has been published.');
          }}
        />
      )}
    </div>
  );
}
