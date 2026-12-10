import apiClient from './apiClient';

export async function createManualOrder(payload) {
  const response = await apiClient.post('/orders', payload);
  return response.data?.data;
}

export async function fetchOrdersList(params = {}, config = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== '')
  );
  const response = await apiClient.get('/orders', {
    ...config,
    params: {
      sort: 'created_at:desc',
      ...cleanParams,
    },
  });
  return {
    data: Array.isArray(response.data?.data) ? response.data.data : [],
    meta: response.data?.meta || { page: 1, per_page: 20, total: 0 },
  };
}

export async function fetchOrderDetail(orderIdentifier, config = {}) {
  const response = await apiClient.get(`/orders/${encodeURIComponent(orderIdentifier)}`, config);
  return response.data?.data || null;
}

export async function updateOrder(orderIdentifier, payload) {
  const response = await apiClient.patch(
    `/orders/${encodeURIComponent(orderIdentifier)}`,
    payload
  );
  return response.data?.data || null;
}

export async function patchOrderStatus(orderIdentifier, payload) {
  const response = await apiClient.patch(
    `/orders/${encodeURIComponent(orderIdentifier)}/status`,
    payload
  );
  return response.data?.data || null;
}

export async function patchOrderPaymentStatus(orderIdentifier, payload) {
  const response = await apiClient.patch(
    `/orders/${encodeURIComponent(orderIdentifier)}/payment-status`,
    payload
  );
  return response.data?.data || null;
}

export async function checkAdminSession() {
  const response = await apiClient.get('/auth/me');
  return response.data?.data?.admin || null;
}
