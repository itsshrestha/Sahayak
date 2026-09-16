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
      setError('Please select a rating between 1 and 5 stars.');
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-xl bg-card border border-border p-6 shadow-xl space-y-5">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h3 className="text-lg font-bold text-ink">Review Service</h3>
          <button
            onClick={onClose}
            className="text-muted hover:text-ink rounded-lg p-1 hover:bg-surface transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="text-sm text-muted">
          Share your experience with <span className="font-semibold text-ink">{providerName}</span>. Your feedback helps other customers!
        </p>

        {error && (
          <div className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-red-800 text-xs border border-red-200 font-medium">
            <AlertCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Star Rating Input */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-ink uppercase tracking-wider">
              Overall Rating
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
                    className="p-1 text-amber-400 hover:scale-110 transition-transform focus:outline-none"
                  >
                    <Star
                      className={`h-7 w-7 ${
                        active ? 'fill-amber-400 text-amber-400' : 'text-gray-300'
                      }`}
                    />
                  </button>
                );
              })}
              <span className="ml-2 text-sm font-semibold text-ink">
                {hoverRating || rating} / 5
              </span>
            </div>
          </div>

          {/* Comment input */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-ink uppercase tracking-wider">
              Your Feedback (Optional)
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
              placeholder="How was the service quality, timeliness, and professionalism?"
              className="w-full rounded-lg border border-border p-3 text-sm text-ink bg-card focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-border px-4 py-2 text-sm font-medium text-ink hover:bg-surface"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand/90 disabled:opacity-50 transition-all flex items-center gap-2"
            >
              {submitting ? 'Submitting...' : 'Post Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
