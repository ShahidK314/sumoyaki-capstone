import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';

describe('Penjagaan Rute Admin dan Keluar Akun', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  it('mengarahkan pengguna tanpa sesi valid ke /login saat membuka rute area Admin', async () => {
    const fetchSession = vi.fn().mockRejectedValue({
      normalized: { status: 401, code: 'UNAUTHORIZED' },
    });

    render(
      <MemoryRouter initialEntries={['/admin/orders']}>
        <AppRoutes enforceAuth fetchSession={fetchSession} />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /Login Admin Sumoyaki/i })
      ).toBeInTheDocument();
    });

    expect(fetchSession).toHaveBeenCalledTimes(1);
    expect(window.localStorage.length).toBe(0);
    expect(window.sessionStorage.length).toBe(0);
  });

  it('mengizinkan akses area Admin jika sesi aktif lalu mengunci kembali setelah Keluar Akun', async () => {
    const fetchSession = vi.fn().mockResolvedValue({
      id: 'adm-1',
      name: 'Pemilik Sumoyaki',
    });
    const performLogout = vi.fn().mockResolvedValue({ ok: true });

    render(
      <MemoryRouter initialEntries={['/admin/orders/new']}>
        <AppRoutes
          enforceAuth
          fetchSession={fetchSession}
          performLogout={performLogout}
        />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(
        screen.getAllByRole('heading', { name: /Catat Pesanan/i })[0]
      ).toBeInTheDocument();
    });

    const logoutButtons = screen.getAllByRole('button', { name: /Keluar Akun/i });
    expect(logoutButtons.length).toBeGreaterThan(0);

    fireEvent.click(logoutButtons[0]);

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /Login Admin Sumoyaki/i })
      ).toBeInTheDocument();
    });

    expect(performLogout).toHaveBeenCalledTimes(1);
    expect(window.localStorage.length).toBe(0);
    expect(window.sessionStorage.length).toBe(0);
  });
});
