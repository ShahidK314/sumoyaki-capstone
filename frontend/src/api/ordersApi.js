import apiClient from './apiClient';

export async function createManualOrder(payload) {
  const response = await apiClient.post('/orders', payload);
  return response.data?.data;
}

export async function checkAdminSession() {
  const response = await apiClient.get('/auth/me');
  return response.data?.data?.admin || null;
}
