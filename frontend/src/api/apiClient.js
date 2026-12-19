import axios from 'axios';

const DEFAULT_DEV_BASE_URL = 'http://localhost:3000/api/v1';
const DEFAULT_PROD_BASE_URL = '/api/v1';
const DEFAULT_TIMEOUT_MS = 90000; // Q-28: Axios default 90s, overridable via VITE_API_TIMEOUT_MS

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = typeof handler === 'function' ? handler : null;
}

export function resolveApiConfig(env = import.meta.env || {}) {
  const parsedTimeout = Number(env.VITE_API_TIMEOUT_MS);
  const rawBaseUrl = typeof env.VITE_API_BASE_URL === 'string' ? env.VITE_API_BASE_URL.trim() : '';
  const fallbackBaseUrl = env?.PROD === true ? DEFAULT_PROD_BASE_URL : DEFAULT_DEV_BASE_URL;
  const normalizedBaseUrl = rawBaseUrl
    ? rawBaseUrl.replace(/\/+$/, '') || '/'
    : fallbackBaseUrl;

  return {
    baseURL: normalizedBaseUrl,
    timeout: Number.isFinite(parsedTimeout) && parsedTimeout > 0 ? parsedTimeout : DEFAULT_TIMEOUT_MS,
  };
}

export function normalizeApiError(error) {
  const status = error?.response?.status || null;
  const apiError = error?.response?.data?.error || null;

  if (error?.code === 'ECONNABORTED') {
    return {
      status: 504,
      code: 'REQUEST_TIMEOUT',
      message: 'Permintaan melebihi batas waktu tunggu. Silakan coba kembali.',
      details: [],
      originalError: error,
    };
  }

  if (!error?.response) {
    return {
      status: null,
      code: 'NETWORK_ERROR',
      message: 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      details: [],
      originalError: error,
    };
  }

  return {
    status,
    code: apiError?.code || 'INTERNAL_ERROR',
    message: apiError?.message || 'Terjadi kendala saat memproses permintaan.',
    details: Array.isArray(apiError?.details) ? apiError.details : [],
    originalError: error,
  };
}

export function createApiClient(env = import.meta.env || {}) {
  const { baseURL, timeout } = resolveApiConfig(env);

  const client = axios.create({
    baseURL,
    timeout,
    withCredentials: true, // Q-07: HttpOnly server-side session cookie (never localStorage)
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
  });

  client.interceptors.response.use(
    (response) => response,
    (error) => {
      const normalized = normalizeApiError(error);
      if (normalized.status === 401 && unauthorizedHandler) {
        unauthorizedHandler(normalized);
      }
      error.normalized = normalized;
      return Promise.reject(error);
    }
  );

  return client;
}

export const apiClient = createApiClient();
export default apiClient;
