import api from './axios';

export async function submitVerification(payload) {
  const { data } = await api.post('/verifications', payload);
  return data.data;
}

export async function getVerificationStatus() {
  const { data } = await api.get('/verifications/status');
  return data.data;
}

export async function listVerificationRequests(params = {}) {
  const { data } = await api.get('/verifications', { params });
  return data;
}

export async function reviewVerificationRequest(id, payload) {
  const { data } = await api.patch(`/verifications/${id}/review`, payload);
  return data.data;
}
