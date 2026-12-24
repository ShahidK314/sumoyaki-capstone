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

export const XLSX_MIME_TYPE =
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

export function buildDefaultExportFilename(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const pick = (type) => parts.find((p) => p.type === type)?.value || '';
  return `sumoyaki-pesanan-${pick('year')}${pick('month')}${pick('day')}.xlsx`;
}

export function parseContentDispositionFilename(header) {
  if (typeof header !== 'string') return null;
  const match = /filename="?([^";]+)"?/i.exec(header);
  const name = match ? match[1].trim() : '';
  // Only accept a plain file name (no path separators) for the download attribute.
  return name && !/[\\/]/.test(name) ? name : null;
}

function readBlobAsText(blob) {
  if (typeof blob.text === 'function') return blob.text();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(blob);
  });
}

async function readBlobErrorMessage(error) {
  const data = error?.response?.data;
  if (typeof Blob === 'undefined' || !(data instanceof Blob)) return;
  try {
    const parsed = JSON.parse(await readBlobAsText(data));
    const apiError = parsed?.error;
    if (apiError?.message) {
      error.normalized = {
        ...(error.normalized || {}),
        code: apiError.code || error.normalized?.code || 'INTERNAL_ERROR',
        message: apiError.message,
      };
    }
  } catch {
    // Body is not JSON: keep the normalized fallback message.
  }
}

/**
 * Download the order list as .xlsx using the same filters as fetchOrdersList.
 * Returns { blob, filename }.
 */
export async function exportOrdersExcel(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(
      ([key, value]) =>
        value !== undefined && value !== null && value !== '' && key !== 'page' && key !== 'per_page'
    )
  );
  try {
    const response = await apiClient.get('/orders/export', {
      params: { sort: 'created_at:desc', ...cleanParams },
      responseType: 'blob',
      headers: { Accept: XLSX_MIME_TYPE },
    });
    const blob =
      response.data instanceof Blob ? response.data : new Blob([response.data], { type: XLSX_MIME_TYPE });
    const filename =
      parseContentDispositionFilename(response.headers?.['content-disposition']) ||
      buildDefaultExportFilename();
    return { blob, filename };
  } catch (error) {
    await readBlobErrorMessage(error);
    throw error;
  }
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
