import api from './axios';

export async function createBooking(payload) {
  const { data } = await api.post('/bookings', payload);
  return data.data;
}

export async function getBookings(params = {}) {
  const { data } = await api.get('/bookings', { params });
  return data;
}

export async function getBooking(id) {
  const { data } = await api.get(`/bookings/${id}`);
  return data.data;
}

export async function updateBookingStatus(id, { status, cancelReason }) {
  const { data } = await api.patch(`/bookings/${id}/status`, { status, cancelReason });
  return data.data;
}

export async function cancelBooking(id, { cancelReason } = {}) {
  const { data } = await api.post(`/bookings/${id}/cancel`, { cancelReason });
  return data.data;
}
