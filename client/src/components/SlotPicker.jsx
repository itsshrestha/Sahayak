import { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { getAvailableSlots } from '../api/availabilityApi';

// ── Helpers ──────────────────────────────────────────────────────────────────

function addDays(date, n) {
  const d = new Date(date);
  d.setUTCDate(d.getUTCDate() + n);
  return d;
}

function toDateString(date) {
  return date.toISOString().slice(0, 10);
}

function formatDay(dateStr) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(d);
}

function formatTime(time) {
  const [h, m] = time.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const display = h % 12 || 12;
  return `${display}:${String(m).padStart(2, '0')} ${suffix}`;
}

const TODAY = toDateString(new Date());

// ── Component ─────────────────────────────────────────────────────────────────

/**
 * SlotPicker lets customers browse a provider's available time slots by date.
 *
 * Props:
 *  - providerId: string
 *  - serviceId?: string  (narrows duration from service)
 *  - duration?: number   (minutes, fallback when no service)
 *  - onSlotSelect?: (slot: { date, startTime, endTime }) => void
 *  - selectedSlot?: { date, startTime, endTime } | null
 */
export default function SlotPicker({
  providerId,
  serviceId,
  duration = 60,
  onSlotSelect,
  selectedSlot,
}) {
  const [currentDate, setCurrentDate] = useState(TODAY);
  const [slots, setSlots] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadSlots = useCallback(
    async (date) => {
      setLoading(true);
      setError('');
      setSlots([]);
      setMessage('');

      try {
        const res = await getAvailableSlots(providerId, {
          date,
          duration,
          ...(serviceId ? { serviceId } : {}),
        });
        setSlots(res.data.slots || []);
        setMessage(res.data.message || '');
      } catch {
        setError("Couldn't load available slots. Please try again.");
      } finally {
        setLoading(false);
      }
    },
    [providerId, serviceId, duration]
  );

  useEffect(() => {
    loadSlots(currentDate);
  }, [currentDate, loadSlots]);

  function goPrev() {
    const prev = toDateString(addDays(new Date(`${currentDate}T00:00:00Z`), -1));
    if (prev < TODAY) return;
    setCurrentDate(prev);
  }

  function goNext() {
    setCurrentDate(toDateString(addDays(new Date(`${currentDate}T00:00:00Z`), 1)));
  }

  return (
    <div>
      {/* Date navigator */}
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={goPrev}
          disabled={currentDate <= TODAY}
          aria-label="Previous day"
          className="rounded-md p-1.5 text-muted hover:bg-surface disabled:opacity-30"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden />
        </button>

        <p className="text-sm font-medium text-ink">{formatDay(currentDate)}</p>

        <button
          type="button"
          onClick={goNext}
          aria-label="Next day"
          className="rounded-md p-1.5 text-muted hover:bg-surface"
        >
          <ChevronRight className="h-4 w-4" aria-hidden />
        </button>
      </div>

      {/* Slots */}
      {loading && (
        <div className="flex justify-center py-6">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand border-t-transparent" />
        </div>
      )}

      {!loading && error && (
        <p className="py-4 text-center text-xs text-red-600">{error}</p>
      )}

      {!loading && !error && slots.length === 0 && (
        <div className="rounded-lg border border-dashed border-border bg-surface px-4 py-6 text-center">
          <Clock className="mx-auto mb-2 h-5 w-5 text-muted" aria-hidden />
          <p className="text-sm text-muted">{message || 'No available slots on this day.'}</p>
        </div>
      )}

      {!loading && !error && slots.length > 0 && (
        <div className="grid grid-cols-2 gap-2">
          {slots.map((slot) => {
            const isSelected =
              selectedSlot?.date === currentDate &&
              selectedSlot?.startTime === slot.startTime;

            return (
              <button
                key={`${slot.startTime}-${slot.endTime}`}
                type="button"
                onClick={() =>
                  onSlotSelect?.({
                    date: currentDate,
                    startTime: slot.startTime,
                    endTime: slot.endTime,
                  })
                }
                className={`rounded-md border px-3 py-2 text-center text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-1 ${
                  isSelected
                    ? 'border-brand bg-brand text-white'
                    : 'border-border bg-white text-ink hover:border-brand hover:bg-brand/5'
                }`}
                aria-pressed={isSelected}
              >
                {formatTime(slot.startTime)}
              </button>
            );
          })}
        </div>
      )}

      {/* Selected slot summary */}
      {selectedSlot && selectedSlot.date === currentDate && (
        <p className="mt-3 text-center text-xs text-muted">
          Selected:{' '}
          <span className="font-medium text-ink">
            {formatDay(selectedSlot.date)}, {formatTime(selectedSlot.startTime)}–
            {formatTime(selectedSlot.endTime)}
          </span>
        </p>
      )}
    </div>
  );
}
