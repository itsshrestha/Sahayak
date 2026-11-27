import { useState } from 'react';
import { Star, X, AlertCircle } from 'lucide-react';
import { createReview } from '../api/reviewApi';

export default function ReviewModal({ bookingId, providerName, onClose, onSuccess }) {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (rating < 1 || rating > 5) {
      setError('Select a rating between 1 and 5 stars.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const review = await createReview({
        bookingId,
        rating,
        comment,
      });

      if (onSuccess) onSuccess(review);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to submit review.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
      <div className="w-full max-w-md rounded-xl bg-card border border-border-strong p-6 popover-shadow space-y-5">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h3 className="text-base font-semibold text-ink">Review service</h3>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center text-muted hover:text-ink rounded-lg hover:bg-surface transition-colors duration-150"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <p className="text-sm text-ink-secondary">
          Share your experience with <span className="font-medium text-ink">{providerName}</span>.
        </p>

        {error && (
          <div className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-red-800 text-xs border border-red-200 font-medium">
            <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" strokeWidth={1.5} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-ink">
              Overall rating
            </label>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => {
                const active = star <= (hoverRating || rating);
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="p-1 text-amber-500 transition-colors duration-150 rounded-md hover:bg-surface"
                  >
                    <Star
                      className={`h-6 w-6 ${
                        active ? 'fill-amber-500 text-amber-500' : 'text-border-strong'
                      }`}
                      strokeWidth={1.5}
                    />
                  </button>
                );
              })}
              <span className="ml-2 font-mono text-sm font-medium tabular-nums text-ink">
                {hoverRating || rating} / 5
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-ink">
              Feedback (optional)
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
              placeholder="Share details on quality, punctuality, and pricing"
              className="w-full rounded-lg border border-border-strong p-3 text-sm text-ink bg-card placeholder:text-muted focus:border-brand focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded-lg border border-border-strong bg-surface px-4 text-sm font-medium text-ink hover:bg-canvas transition-colors duration-150"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="h-9 rounded-lg bg-brand px-4 text-sm font-medium text-[#fdfbf7] hover:bg-brand-dark disabled:opacity-50 transition-colors duration-150"
            >
              {submitting ? 'Submitting…' : 'Post review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
