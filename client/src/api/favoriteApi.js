import api from './axios';

export async function toggleFavorite(payload) {
  const { data } = await api.post('/favorites/toggle', payload);
  return data.data;
}

export async function checkFavoriteStatus(providerId) {
  const { data } = await api.get(`/favorites/check/${providerId}`);
  return data.data;
}

export async function getCustomerFavorites(params = {}) {
  const { data } = await api.get('/favorites', { params });
  return data;
}
