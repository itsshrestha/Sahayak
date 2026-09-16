const DAY_NAMES = [
  'SUNDAY',
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
];

const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function isValidTime(value) {
  return typeof value === 'string' && TIME_RE.test(value);
}

export function timeToMinutes(time) {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

export function minutesToTime(total) {
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function rangesOverlap(startA, endA, startB, endB) {
  return startA < endB && startB < endA;
}

export function parseDateOnly(value) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  if (
    date.getUTCFullYear() !== y ||
    date.getUTCMonth() !== m - 1 ||
    date.getUTCDate() !== d
  ) {
    return null;
  }
  return date;
}

export function formatDateOnly(date) {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function dayOfWeekFromDate(date) {
  return DAY_NAMES[date.getUTCDay()];
}

/**
 * Generate bookable slots inside windows, excluding busy ranges.
 * @param {{ startTime: string, endTime: string }[]} windows
 * @param {{ startTime: string, endTime: string }[]} busyRanges
 * @param {number} durationMinutes
 * @param {number} [stepMinutes]
 */
export function generateSlots(windows, busyRanges = [], durationMinutes = 60, stepMinutes) {
  const step = stepMinutes || durationMinutes;
  const slots = [];

  for (const window of windows) {
    const winStart = timeToMinutes(window.startTime);
    const winEnd = timeToMinutes(window.endTime);
    if (winEnd <= winStart) continue;

    for (let start = winStart; start + durationMinutes <= winEnd; start += step) {
      const end = start + durationMinutes;
      const conflicts = busyRanges.some((busy) =>
        rangesOverlap(start, end, timeToMinutes(busy.startTime), timeToMinutes(busy.endTime))
      );
      if (!conflicts) {
        slots.push({
          startTime: minutesToTime(start),
          endTime: minutesToTime(end),
        });
      }
    }
  }

  return slots;
}

export { DAY_NAMES };
