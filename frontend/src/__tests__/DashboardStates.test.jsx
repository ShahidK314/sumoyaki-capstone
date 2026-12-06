import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import DashboardPage from '../pages/DashboardPage';

vi.mock('recharts', async () => {
  const actual = await vi.importActual('recharts');
  return {
    ...actual,
    ResponsiveContainer: ({ children }) => (
      <div data-testid="recharts-responsive-container" style={{ width: 640, height: 220 }}>
        {children}
      </div>
    ),
  };
});

describe('Empty State dan Pesan Gagal Analisis Dashboard (Task 9)', () => {
  it('menampilkan empty state informatif saat meta.empty = true tanpa menampilkan angka lama', async () => {
    const user = userEvent.setup();
    const onFilterChange = vi.fn();

    render(
      <MemoryRouter>
        <DashboardPage
          onFilterChange={onFilterChange}
          initialData={{
            meta: { filters: { month: '2', year: '2025' }, empty: true },
          }}
        />
      </MemoryRouter>
    );

    const emptyState = screen.getByRole('status', { name: 'Dashboard kosong' });
    expect(within(emptyState).getByText('Belum ada data pesanan pada periode ini')).toBeInTheDocument();
    expect(screen.queryByRole('article', { name: 'Kartu Rekap Permintaan' })).not.toBeInTheDocument();
    expect(screen.queryByRole('article', { name: 'Kartu Status Pembayaran' })).not.toBeInTheDocument();

    // Filter bar tetap aktif dan Reset Filter berfungsi
    expect(screen.getByRole('region', { name: 'Filter Dashboard' })).toBeInTheDocument();
    await user.click(within(emptyState).getByRole('button', { name: 'Reset Filter' }));
    expect(onFilterChange).toHaveBeenCalledWith({ month: 'ALL', year: '2026' });
  });

  it('menampilkan pesan ramah pengguna saat 502 ANALYTICS_UNAVAILABLE tanpa memblokir navigasi ke pesanan', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();

    render(
      <MemoryRouter>
        <DashboardPage
          error={{ status: 502, code: 'ANALYTICS_UNAVAILABLE' }}
          onRetry={onRetry}
        />
      </MemoryRouter>
    );

    const alert = screen.getByRole('alert', { name: 'Gagal memuat analisis' });
    expect(within(alert).getByText('Layanan analisis sedang tidak tersedia')).toBeInTheDocument();
    expect(within(alert).getByText(/502 ANALYTICS_UNAVAILABLE/i)).toBeInTheDocument();

    const ordersLink = within(alert).getByRole('link', { name: 'Buka Daftar Pesanan' });
    expect(ordersLink).toHaveAttribute('href', '/admin/orders');

    await user.click(within(alert).getByRole('button', { name: 'Coba Lagi' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('article', { name: 'Kartu Rekap Permintaan' })).not.toBeInTheDocument();
  });
});
