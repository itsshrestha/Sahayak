import api from './axios';

export async function createReview(payload) {
  const { data } = await api.post('/reviews', payload);
  return data.data;
}

export async function getProviderReviews(providerId, params = {}) {
  const { data } = await api.get(`/reviews/provider/${providerId}`, { params });
  return data;
}

export async function getCustomerReviews(params = {}) {
  const { data } = await api.get('/reviews/me', { params });
  return data;
}
