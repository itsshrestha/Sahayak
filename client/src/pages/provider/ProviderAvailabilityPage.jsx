import { useEffect, useState, useCallback } from 'react';
import { Check, Trash2, Plus, Clock, CalendarOff, AlertCircle } from 'lucide-react';
import {
  getMyAvailability,
  setMyAvailability,
  addBlockedDate,
  removeBlockedDate,
} from '../../api/availabilityApi';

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

function isValidTimeRange(start, end) {
  return start < end;
}

function Toast({ message, type = 'success', onDismiss }) {
  useEffect(() => {
    const t = setTimeout(onDismiss, 4000);
    return () => clearTimeout(t);
  }, [onDismiss]);

  const base =
    'fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-lg border px-4 py-3 text-sm popover-shadow transition-opacity duration-200';
  const variants = {
    success: 'bg-card border-[#bbf7d0] text-[#15803d]',
    error: 'bg-card border-red-200 text-red-700',
  };

  return (
    <div className={`${base} ${variants[type]}`} role="alert">
      {type === 'success' ? (
        <Check className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden />
      ) : (
        <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden />
      )}
      <span>{message}</span>
    </div>
  );
}

function DayRow({ row, onChange }) {
  const timeError = row.enabled && !isValidTimeRange(row.startTime, row.endTime);

  return (
    <div
      className={`flex flex-col gap-3 rounded-xl border px-4 py-3.5 transition-colors duration-150 sm:flex-row sm:items-center ${
        row.enabled ? 'border-border-strong bg-card' : 'border-border bg-surface/60'
      }`}
    >
      <label className="flex w-36 shrink-0 cursor-pointer select-none items-center gap-3">
        <button
          type="button"
          role="switch"
          aria-checked={row.enabled}
          aria-label={`Toggle ${row.label}`}
          onClick={() => onChange({ ...row, enabled: !row.enabled })}
          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors duration-150 ${
            row.enabled ? 'bg-brand' : 'bg-border-strong'
          }`}
        >
          <span
            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-card transition-transform duration-150 ${
              row.enabled ? 'translate-x-4' : 'translate-x-1'
            }`}
          />
        </button>
        <span className={`text-sm font-medium ${row.enabled ? 'text-ink' : 'text-muted'}`}>
          {row.label}
        </span>
      </label>

      {row.enabled ? (
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label htmlFor={`start-${row.day}`} className="sr-only">
              Start time for {row.label}
            </label>
            <input
              id={`start-${row.day}`}
              type="time"
              value={row.startTime}
              onChange={(e) => onChange({ ...row, startTime: e.target.value })}
              className="h-9 rounded-lg border border-border-strong bg-card px-3 font-mono text-sm tabular-nums text-ink focus:border-brand focus:outline-none"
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
              className="h-9 rounded-lg border border-border-strong bg-card px-3 font-mono text-sm tabular-nums text-ink focus:border-brand focus:outline-none"
            />
          </div>
          {timeError && (
            <p className="text-xs text-red-700">End time must be after start time.</p>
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
    <div className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3">
      <div>
        <p className="font-mono text-sm font-medium tabular-nums text-ink">{item.date}</p>
        {item.startTime && item.endTime ? (
          <p className="font-mono text-xs tabular-nums text-muted">
            {item.startTime}–{item.endTime}
          </p>
        ) : (
          <p className="text-xs text-muted">Full day</p>
        )}
        {item.reason && <p className="mt-0.5 text-xs text-ink-secondary">{item.reason}</p>}
      </div>
      <button
        type="button"
        onClick={handleRemove}
        disabled={removing}
        aria-label={`Remove blocked date ${item.date}`}
        className="ml-4 shrink-0 flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-red-50 hover:text-red-700 disabled:opacity-50 transition-colors duration-150"
      >
        <Trash2 className="h-4 w-4" strokeWidth={1.5} aria-hidden />
      </button>
    </div>
  );
}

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
        ...(form.isPartial ? { startTime: form.startTime, endTime: form.endTime } : {}),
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
      className="rounded-xl border border-dashed border-border-strong bg-surface p-5"
    >
      <p className="mb-3 text-sm font-medium text-ink">Block a date or period</p>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="block-date" className="mb-1.5 block text-xs font-medium text-ink">
            Date
          </label>
          <input
            id="block-date"
            type="date"
            min={today}
            value={form.date}
            onChange={(e) => handleChange('date', e.target.value)}
            required
            className="h-9 w-full rounded-lg border border-border-strong bg-card px-3 font-mono text-sm tabular-nums text-ink focus:border-brand focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="block-reason" className="mb-1.5 block text-xs font-medium text-ink">
            Reason (optional)
          </label>
          <input
            id="block-reason"
            type="text"
            placeholder="Holiday or personal leave"
            value={form.reason}
            onChange={(e) => handleChange('reason', e.target.value)}
            maxLength={200}
            className="h-9 w-full rounded-lg border border-border-strong bg-card px-3 text-sm text-ink placeholder:text-muted focus:border-brand focus:outline-none"
          />
        </div>
      </div>

      <label className="mt-3 flex cursor-pointer select-none items-center gap-2 text-sm text-ink-secondary">
        <input
          id="partial-toggle"
          type="checkbox"
          checked={form.isPartial}
          onChange={(e) => handleChange('isPartial', e.target.checked)}
          className="h-4 w-4 rounded border-border-strong accent-brand"
        />
        <span>Block only a time range (partial day)</span>
      </label>

      {form.isPartial && (
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="block-start" className="mb-1.5 block text-xs font-medium text-ink">
              Start time
            </label>
            <input
              id="block-start"
              type="time"
              value={form.startTime}
              onChange={(e) => handleChange('startTime', e.target.value)}
              className="h-9 w-full rounded-lg border border-border-strong bg-card px-3 font-mono text-sm tabular-nums text-ink focus:border-brand focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="block-end" className="mb-1.5 block text-xs font-medium text-ink">
              End time
            </label>
            <input
              id="block-end"
              type="time"
              value={form.endTime}
              onChange={(e) => handleChange('endTime', e.target.value)}
              className="h-9 w-full rounded-lg border border-border-strong bg-card px-3 font-mono text-sm tabular-nums text-ink focus:border-brand focus:outline-none"
            />
          </div>
        </div>
      )}

      {error && (
        <p className="mt-2 flex items-center gap-1.5 text-xs text-red-700">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden />
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={saving}
        className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg bg-brand px-4 text-sm font-medium text-[#fdfbf7] hover:bg-brand-dark disabled:opacity-60 transition-colors duration-150"
      >
        <Plus className="h-4 w-4" strokeWidth={1.5} aria-hidden />
        <span>{saving ? 'Adding…' : 'Add blocked date'}</span>
      </button>
    </form>
  );
}

export default function ProviderAvailabilityPage() {
  const [schedule, setSchedule] = useState(
    DAYS.map((d) => ({
      ...d,
      day: d.key,
      enabled: false,
      startTime: DEFAULT_START,
      endTime: DEFAULT_END,
      id: null,
    }))
  );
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
      showToast('Weekly schedule saved.');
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
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-medium text-ink">Availability</h1>
        <p className="mt-1 text-sm text-muted">
          Set weekly working hours and block specific dates when unavailable.
        </p>
      </div>

      {/* Weekly schedule */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted" strokeWidth={1.5} aria-hidden />
            <h2 className="text-base font-medium text-ink">Weekly schedule</h2>
          </div>
          <span className="font-mono text-xs tabular-nums text-muted">
            {enabledCount} day{enabledCount !== 1 ? 's' : ''} active
          </span>
        </div>

        <div className="space-y-2.5">
          {schedule.map((row) => (
            <DayRow key={row.day} row={row} onChange={handleDayChange} />
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted">
            Customers see these hours when choosing a slot on your profile.
          </p>
          <button
            id="save-schedule-btn"
            type="button"
            onClick={handleSaveSchedule}
            disabled={saving}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand px-5 text-sm font-medium text-[#fdfbf7] hover:bg-brand-dark disabled:opacity-60 transition-colors duration-150"
          >
            {saving ? (
              <>
                <span
                  className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#fdfbf7] border-t-transparent"
                  aria-hidden
                />
                <span>Saving…</span>
              </>
            ) : (
              <>
                <Check className="h-4 w-4" strokeWidth={1.5} aria-hidden />
                <span>Save schedule</span>
              </>
            )}
          </button>
        </div>
      </section>

      <hr className="border-border" />

      {/* Blocked dates */}
      <section>
        <div className="mb-3 flex items-center gap-2">
          <CalendarOff className="h-4 w-4 text-muted" strokeWidth={1.5} aria-hidden />
          <h2 className="text-base font-medium text-ink">Blocked dates</h2>
        </div>
        <p className="mb-4 text-sm text-ink-secondary">
          Block holidays, personal leave, or partial time ranges to override your weekly schedule.
        </p>

        {blockedDates.length > 0 ? (
          <div className="mb-5 space-y-2">
            {blockedDates.map((item) => (
              <BlockedDateRow key={item.id} item={item} onRemove={handleRemoveBlockedDate} />
            ))}
          </div>
        ) : (
          <p className="mb-5 rounded-xl border border-dashed border-border-strong bg-surface px-4 py-6 text-center text-sm text-muted">
            No blocked dates scheduled
          </p>
        )}

        <AddBlockedDateForm onAdd={handleAddBlockedDate} />
      </section>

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
