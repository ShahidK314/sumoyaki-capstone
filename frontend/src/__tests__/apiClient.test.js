import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  createApiClient,
  resolveApiConfig,
  normalizeApiError,
  setUnauthorizedHandler,
} from '../api/apiClient';

describe('Modul API Client Axios Terpusat (NFR-14, Q-07, Q-28)', () => {
  afterEach(() => {
    setUnauthorizedHandler(null);
  });

  it('membaca baseURL dan timeout dari environment serta mengaktifkan withCredentials untuk cookie HttpOnly', () => {
    const cfg = resolveApiConfig({
      VITE_API_BASE_URL: 'https://api.sumoyaki.example/api/v1',
      VITE_API_TIMEOUT_MS: '45000',
    });
    expect(cfg).toEqual({
      baseURL: 'https://api.sumoyaki.example/api/v1',
      timeout: 45000,
    });

    const client = createApiClient({
      VITE_API_BASE_URL: 'https://api.sumoyaki.example/api/v1',
      VITE_API_TIMEOUT_MS: '45000',
    });

    expect(client.defaults.baseURL).toBe('https://api.sumoyaki.example/api/v1');
    expect(client.defaults.timeout).toBe(45000);
    expect(client.defaults.withCredentials).toBe(true);
    expect(client.defaults.headers['Content-Type']).toBe('application/json');
  });

  it('mendukung relative baseURL /api/v1 untuk proxy same-origin Netlify serta fallback /api/v1 di mode produksi', () => {
    expect(resolveApiConfig({ VITE_API_BASE_URL: ' /api/v1/ ' }).baseURL).toBe('/api/v1');
    expect(resolveApiConfig({ PROD: true }).baseURL).toBe('/api/v1');

    const relativeClient = createApiClient({ VITE_API_BASE_URL: '/api/v1' });
    expect(relativeClient.defaults.baseURL).toBe('/api/v1');
    expect(relativeClient.defaults.withCredentials).toBe(true);
  });

  it('menangani timeout (ECONNABORTED), network error, dan memicu handler 401 saat sesi kedaluwarsa', async () => {
    const onUnauthorized = vi.fn();
    setUnauthorizedHandler(onUnauthorized);

    const client = createApiClient();
    client.defaults.adapter = async (config) => {
      if (config.url === '/timeout') {
        const err = new Error('timeout of 90000ms exceeded');
        err.code = 'ECONNABORTED';
        throw err;
      }
      if (config.url === '/auth/me') {
        const err = new Error('Unauthorized');
        err.response = {
          status: 401,
          data: {
            error: {
              code: 'UNAUTHENTICATED',
              message: 'Sesi Admin telah berakhir.',
            },
          },
        };
        throw err;
      }
      return { data: { data: { ok: true } }, status: 200, statusText: 'OK', headers: {}, config };
    };

    await expect(client.get('/timeout')).rejects.toMatchObject({
      normalized: {
        status: 504,
        code: 'REQUEST_TIMEOUT',
      },
    });

    await expect(client.get('/auth/me')).rejects.toMatchObject({
      normalized: {
        status: 401,
        code: 'UNAUTHENTICATED',
      },
    });
    expect(onUnauthorized).toHaveBeenCalledTimes(1);

    const netErr = normalizeApiError(new Error('Network Error'));
    expect(netErr.code).toBe('NETWORK_ERROR');
  });
});
