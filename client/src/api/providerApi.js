import api from './axios';

export async function getProviders(params) {
  const { data } = await api.get('/providers', { params });
  return data;
}

export async function getProvider(id) {
  const { data } = await api.get(`/providers/${id}`);
  return data;
}

export async function getMyProviderProfile() {
  const { data } = await api.get('/providers/me');
  return data;
}

export async function createProviderProfile(payload) {
  const { data } = await api.post('/providers/profile', payload);
  return data;
}

export async function updateProviderProfile(payload) {
  const { data } = await api.patch('/providers/profile', payload);
  return data;
}
