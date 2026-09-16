import { useEffect, useState, useCallback } from 'react';
import { Check, Trash2, Plus, Clock, CalendarOff, AlertCircle } from 'lucide-react';
import {
  getMyAvailability,
  setMyAvailability,
  addBlockedDate,
  removeBlockedDate,
} from '../../api/availabilityApi';

// ── Constants ─────────────────────────────────────────────────────────────────

const DAYS = [
  { key: 'MONDAY', label: 'Monday' },
  { key: 'TUESDAY', label: 'Tuesday' },
  { key: 'WEDNESDAY', label: 'Wednesday' },
  { key: 'THURSDAY', label: 'Thursday' },
  { key: 'FRIDAY', label: 'Friday' },
  { key: 'SATURDAY', label: 'Saturday' },
  { key: 'SUNDAY', label: 'Sunday' },
];

const DEFAULT_START = '09:00';
const DEFAULT_END = '17:00';

function buildDefaultSchedule(existingWindows) {
  return DAYS.map((day) => {
    const existing = existingWindows?.filter((w) => w.dayOfWeek === day.key) ?? [];
    if (existing.length > 0) {
      return {
        day: day.key,
        label: day.label,
        enabled: existing.some((w) => w.isActive),
        startTime: existing[0].startTime,
        endTime: existing[0].endTime,
        id: existing[0].id,
      };
    }
    return {
      day: day.key,
      label: day.label,
      enabled: false,
      startTime: DEFAULT_START,
      endTime: DEFAULT_END,
      id: null,
    };
  });
}

// ── Time validation helper ───────────────────────────────────────────────────

function isValidTimeRange(start, end) {
  return start < end;
}

// ── Sub-components ───────────────────────────────────────────────────────────

function Toast({ message, type = 'success', onDismiss }) {
  useEffect(() => {
    const t = setTimeout(onDismiss, 4000);
    return () => clearTimeout(t);
  }, [onDismiss]);

  const base =
    'fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-lg border px-4 py-3 text-sm shadow-lg transition-all duration-300';
  const variants = {
    success: 'bg-white border-green-200 text-green-800',
    error: 'bg-white border-red-200 text-red-700',
  };

  return (
    <div className={`${base} ${variants[type]}`} role="alert">
      {type === 'success' ? (
        <Check className="h-4 w-4 shrink-0 text-green-500" aria-hidden />
      ) : (
        <AlertCircle className="h-4 w-4 shrink-0 text-red-500" aria-hidden />
      )}
      <span>{message}</span>
    </div>
  );
}

function DayRow({ row, onChange }) {
  const timeError = row.enabled && !isValidTimeRange(row.startTime, row.endTime);

  return (
    <div
      className={`flex flex-col gap-3 rounded-lg border px-4 py-4 transition-colors sm:flex-row sm:items-center ${
        row.enabled ? 'border-border bg-white' : 'border-border bg-surface'
      }`}
    >
      {/* Toggle + label */}
      <label className="flex w-36 shrink-0 cursor-pointer select-none items-center gap-3">
        <button
          type="button"
          role="switch"
          aria-checked={row.enabled}
          aria-label={`Toggle ${row.label}`}
          onClick={() => onChange({ ...row, enabled: !row.enabled })}
          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 ${
            row.enabled ? 'bg-brand' : 'bg-gray-200'
          }`}
        >
          <span
            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
              row.enabled ? 'translate-x-4' : 'translate-x-1'
            }`}
          />
        </button>
        <span
          className={`text-sm font-medium ${row.enabled ? 'text-ink' : 'text-muted'}`}
        >
          {row.label}
        </span>
      </label>

      {/* Time pickers */}
      {row.enabled ? (
        <div className="flex flex-1 items-center gap-3">
          <div className="flex items-center gap-2">
            <label htmlFor={`start-${row.day}`} className="sr-only">
              Start time for {row.label}
            </label>
            <input
              id={`start-${row.day}`}
              type="time"
              value={row.startTime}
              onChange={(e) => onChange({ ...row, startTime: e.target.value })}
              className="rounded-md border border-border px-3 py-1.5 text-sm text-ink focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
            />
          </div>
          <span className="text-xs text-muted">to</span>
          <div className="flex items-center gap-2">
            <label htmlFor={`end-${row.day}`} className="sr-only">
              End time for {row.label}
            </label>
            <input
              id={`end-${row.day}`}
              type="time"
              value={row.endTime}
              onChange={(e) => onChange({ ...row, endTime: e.target.value })}
              className="rounded-md border border-border px-3 py-1.5 text-sm text-ink focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
            />
          </div>
          {timeError && (
            <p className="text-xs text-red-600">End time must be after start time.</p>
          )}
        </div>
      ) : (
        <p className="text-sm text-muted">Unavailable</p>
      )}
    </div>
  );
}

function BlockedDateRow({ item, onRemove }) {
  const [removing, setRemoving] = useState(false);

  async function handleRemove() {
    setRemoving(true);
    await onRemove(item.id);
    setRemoving(false);
  }

  return (
    <div className="flex items-center justify-between rounded-lg border border-border bg-white px-4 py-3">
      <div>
        <p className="text-sm font-medium text-ink">{item.date}</p>
        {item.startTime && item.endTime ? (
          <p className="text-xs text-muted">
            {item.startTime}–{item.endTime}
          </p>
        ) : (
          <p className="text-xs text-muted">Full day</p>
        )}
        {item.reason && <p className="mt-0.5 text-xs text-muted italic">{item.reason}</p>}
      </div>
      <button
        type="button"
        onClick={handleRemove}
        disabled={removing}
        aria-label={`Remove blocked date ${item.date}`}
        className="ml-4 shrink-0 rounded-md p-1.5 text-muted hover:bg-surface hover:text-red-600 disabled:opacity-50"
      >
        <Trash2 className="h-4 w-4" aria-hidden />
      </button>
    </div>
  );
}

// ── Add Blocked Date Form ─────────────────────────────────────────────────────

function AddBlockedDateForm({ onAdd }) {
  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({
    date: '',
    startTime: '',
    endTime: '',
    reason: '',
    isPartial: false,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.date) {
      setError('Please select a date.');
      return;
    }
    if (form.isPartial && (!form.startTime || !form.endTime)) {
      setError('Please provide both start and end times for a partial block.');
      return;
    }
    if (form.isPartial && form.startTime >= form.endTime) {
      setError('End time must be after start time.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const payload = {
        date: form.date,
        reason: form.reason || undefined,
        ...(form.isPartial
          ? { startTime: form.startTime, endTime: form.endTime }
          : {}),
      };
      await onAdd(payload);
      setForm({ date: '', startTime: '', endTime: '', reason: '', isPartial: false });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add blocked date.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border border-dashed border-border bg-surface p-4"
    >
      <p className="mb-3 text-sm font-medium text-ink">Block a date or period</p>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="block-date" className="mb-1 block text-xs font-medium text-muted">
            Date
          </label>
          <input
            id="block-date"
            type="date"
            min={today}
            value={form.date}
            onChange={(e) => handleChange('date', e.target.value)}
            required
            className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
          />
        </div>

        <div>
          <label htmlFor="block-reason" className="mb-1 block text-xs font-medium text-muted">
            Reason (optional)
          </label>
          <input
            id="block-reason"
            type="text"
            placeholder="Holiday, personal, etc."
            value={form.reason}
            onChange={(e) => handleChange('reason', e.target.value)}
            maxLength={200}
            className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
          />
        </div>
      </div>

      {/* Partial day toggle */}
      <label className="mt-3 flex cursor-pointer select-none items-center gap-2 text-sm text-muted">
        <input
          id="partial-toggle"
          type="checkbox"
          checked={form.isPartial}
          onChange={(e) => handleChange('isPartial', e.target.checked)}
          className="rounded border-border accent-brand"
        />
        Block only a time range (partial day)
      </label>

      {form.isPartial && (
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="block-start" className="mb-1 block text-xs font-medium text-muted">
              Start time
            </label>
            <input
              id="block-start"
              type="time"
              value={form.startTime}
              onChange={(e) => handleChange('startTime', e.target.value)}
              className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
            />
          </div>
          <div>
            <label htmlFor="block-end" className="mb-1 block text-xs font-medium text-muted">
              End time
            </label>
            <input
              id="block-end"
              type="time"
              value={form.endTime}
              onChange={(e) => handleChange('endTime', e.target.value)}
              className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
            />
          </div>
        </div>
      )}

      {error && (
        <p className="mt-2 flex items-center gap-1.5 text-xs text-red-600">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden />
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={saving}
        className="mt-4 inline-flex items-center gap-2 rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60"
      >
        <Plus className="h-4 w-4" aria-hidden />
        {saving ? 'Adding…' : 'Add blocked date'}
      </button>
    </form>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function ProviderAvailabilityPage() {
  const [schedule, setSchedule] = useState(DAYS.map((d) => ({ ...d, day: d.key, enabled: false, startTime: DEFAULT_START, endTime: DEFAULT_END, id: null })));
  const [blockedDates, setBlockedDates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, key: Date.now() });
  }, []);

  useEffect(() => {
    setLoading(true);
    getMyAvailability()
      .then((res) => {
        setSchedule(buildDefaultSchedule(res.data.windows));
        setBlockedDates(res.data.blockedDates || []);
      })
      .catch(() => {
        // New provider — empty schedule is fine
        setSchedule(buildDefaultSchedule([]));
      })
      .finally(() => setLoading(false));
  }, []);

  function handleDayChange(updatedRow) {
    setSchedule((prev) =>
      prev.map((row) => (row.day === updatedRow.day ? updatedRow : row))
    );
  }

  async function handleSaveSchedule() {
    // Validate
    const invalid = schedule.some(
      (row) => row.enabled && !isValidTimeRange(row.startTime, row.endTime)
    );
    if (invalid) {
      showToast('Fix the time ranges before saving.', 'error');
      return;
    }

    const windows = schedule
      .filter((row) => row.enabled)
      .map((row) => ({
        dayOfWeek: row.day,
        startTime: row.startTime,
        endTime: row.endTime,
        isActive: true,
      }));

    if (windows.length === 0) {
      showToast('Enable at least one working day before saving.', 'error');
      return;
    }

    setSaving(true);
    try {
      const res = await setMyAvailability(windows);
      setSchedule(buildDefaultSchedule(res.data));
      showToast('Weekly schedule saved successfully.');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save schedule.', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleAddBlockedDate(payload) {
    const res = await addBlockedDate(payload);
    setBlockedDates((prev) =>
      [...prev, res.data].sort((a, b) => a.date.localeCompare(b.date))
    );
    showToast('Blocked date added.');
  }

  async function handleRemoveBlockedDate(id) {
    try {
      await removeBlockedDate(id);
      setBlockedDates((prev) => prev.filter((b) => b.id !== id));
      showToast('Blocked date removed.');
    } catch {
      showToast('Failed to remove blocked date.', 'error');
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand border-t-transparent" />
      </div>
    );
  }

  const enabledCount = schedule.filter((r) => r.enabled).length;

  return (
    <div className="mx-auto max-w-3xl space-y-10 px-4 py-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Availability</h1>
        <p className="mt-1 text-sm text-muted">
          Set your weekly working hours and block specific dates when you are unavailable.
        </p>
      </div>

      {/* Weekly schedule */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted" aria-hidden />
            <h2 className="text-base font-semibold text-ink">Weekly schedule</h2>
          </div>
          <span className="text-xs text-muted">
            {enabledCount} day{enabledCount !== 1 ? 's' : ''} active
          </span>
        </div>

        <div className="space-y-2.5">
          {schedule.map((row) => (
            <DayRow key={row.day} row={row} onChange={handleDayChange} />
          ))}
        </div>

        <div className="mt-5 flex items-center justify-between">
          <p className="text-xs text-muted">
            Customers will see these hours when viewing your profile.
          </p>
          <button
            id="save-schedule-btn"
            type="button"
            onClick={handleSaveSchedule}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-md bg-brand px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60"
          >
            {saving ? (
              <>
                <span
                  className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent"
                  aria-hidden
                />
                Saving…
              </>
            ) : (
              <>
                <Check className="h-4 w-4" aria-hidden />
                Save schedule
              </>
            )}
          </button>
        </div>
      </section>

      <hr className="border-border" />

      {/* Blocked dates */}
      <section>
        <div className="mb-4 flex items-center gap-2">
          <CalendarOff className="h-4 w-4 text-muted" aria-hidden />
          <h2 className="text-base font-semibold text-ink">Blocked dates</h2>
        </div>
        <p className="mb-4 text-sm text-muted">
          Block specific dates or time periods when you are unavailable — holidays, personal
          time, or maintenance windows. These override your weekly schedule.
        </p>

        {/* Existing blocked dates */}
        {blockedDates.length > 0 ? (
          <div className="mb-5 space-y-2">
            {blockedDates.map((item) => (
              <BlockedDateRow
                key={item.id}
                item={item}
                onRemove={handleRemoveBlockedDate}
              />
            ))}
          </div>
        ) : (
          <p className="mb-5 rounded-lg border border-dashed border-border bg-surface px-4 py-6 text-center text-sm text-muted">
            No blocked dates. When you add them, they will appear here.
          </p>
        )}

        {/* Add form */}
        <AddBlockedDateForm onAdd={handleAddBlockedDate} />
      </section>

      {/* Toast */}
      {toast && (
        <Toast
          key={toast.key}
          message={toast.message}
          type={toast.type}
          onDismiss={() => setToast(null)}
        />
      )}
    </div>
  );
}
