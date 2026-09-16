import api from './axios';

// ── Public ──────────────────────────────────────────────────────────────────

/** Fetch a provider's weekly schedule and upcoming blocked dates (public). */
export async function getProviderAvailability(providerId) {
  const { data } = await api.get(`/providers/${providerId}/availability`);
  return data;
}

/**
 * Fetch available booking slots for a provider on a specific date.
 * @param {string} providerId
 * @param {object} params  { date: 'YYYY-MM-DD', duration?: number, serviceId?: string }
 */
export async function getAvailableSlots(providerId, params) {
  const { data } = await api.get(`/providers/${providerId}/slots`, { params });
  return data;
}

// ── Provider self-management ─────────────────────────────────────────────────

/** Get the authenticated provider's own availability. */
export async function getMyAvailability() {
  const { data } = await api.get('/providers/me/availability');
  return data;
}

/**
 * Replace the provider's entire weekly schedule.
 * @param {{ dayOfWeek: string, startTime: string, endTime: string, isActive?: boolean }[]} windows
 */
export async function setMyAvailability(windows) {
  const { data } = await api.post('/providers/me/availability', { windows });
  return data;
}

/**
 * Update a single availability window by id.
 */
export async function updateMyAvailabilityWindow(payload) {
  const { data } = await api.patch('/providers/me/availability', payload);
  return data;
}

/**
 * Add a blocked date.
 * @param {{ date: string, startTime?: string, endTime?: string, reason?: string }} payload
 */
export async function addBlockedDate(payload) {
  const { data } = await api.post('/providers/me/blocked-dates', payload);
  return data;
}

/** Remove a blocked date by id. */
export async function removeBlockedDate(id) {
  const { data } = await api.delete(`/providers/me/blocked-dates/${id}`);
  return data;
}
