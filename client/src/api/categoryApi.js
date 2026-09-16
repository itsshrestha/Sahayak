import api from './axios';

export async function getCategories(params) {
  const { data } = await api.get('/categories', { params });
  return data;
}

export async function getCategory(idOrSlug) {
  const { data } = await api.get(`/categories/${idOrSlug}`);
  return data;
}
