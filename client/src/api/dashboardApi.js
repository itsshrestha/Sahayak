import api from './axios';

export async function getCustomerDashboard() {
  const { data } = await api.get('/dashboard/customer');
  return data.data;
}

export async function getProviderDashboard() {
  const { data } = await api.get('/dashboard/provider');
  return data.data;
}

export async function getAdminDashboard() {
  const { data } = await api.get('/dashboard/admin');
  return data.data;
}
