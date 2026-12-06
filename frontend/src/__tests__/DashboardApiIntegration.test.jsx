import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import DashboardPage from '../pages/DashboardPage';
import apiClient from '../api/apiClient';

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

function buildApiFixture({ totalOrders = 128, empty = false, month = null, year = 2026 } = {}) {
  const meta = {
    filters: { month, year },
    generated_at: '2026-12-06T12:00:00Z',
    empty,
    excluded_status: 'DIBATALKAN',
  };

  return {
    '/dashboard/summary': {
      data: {
        total_orders: totalOrders,
        by_status: [
          { status: 'DIPROSES', count: 13 },
          { status: 'SELESAI', count: Math.max(0, totalOrders - 13) },
          { status: 'DIBATALKAN', count: 4 },
        ],
        by_payment_status: [
          { payment_status: 'BELUM_DIBAYAR', count: 15 },
          { payment_status: 'LUNAS', count: totalOrders + 4 - 15 },
        ],
      },
      meta,
    },
    '/analytics/toppings': {
      data: {
        toppings: [
          { topping_option: 'OCTOPUS', topping_frequency: 60, topping_box_count: 100, share_pct: 47 },
          { topping_option: 'KEJU', topping_frequency: 40, topping_box_count: 70, share_pct: 31 },
          { topping_option: 'CAMPUR', topping_frequency: 28, topping_box_count: 45, share_pct: 22 },
        ],
      },
      meta,
    },
    '/analytics/products': {
      data: {
        products: [
          { product_type: 'TAKOYAKI', order_count: 100, box_quantity: 200, qty_pcs: 1950, product_share_pct: 78 },
          { product_type: 'OKONOMIYAKI', order_count: 28, box_quantity: 40, qty_pcs: 40, product_share_pct: 22 },
        ],
        takoyaki_portions: [
          {
            label: 'Kecil',
            pieces_per_box: 5,
            order_count: 30,
            box_quantity: 60,
            qty_pcs: 300,
            takoyaki_share_pct: 30,
            toppings: [
              { topping_option: 'OCTOPUS', count: 14 },
              { topping_option: 'KEJU', count: 10 },
              { topping_option: 'CAMPUR', count: 6 },
            ],
          },
          {
            label: 'Sedang',
            pieces_per_box: 10,
            order_count: 50,
            box_quantity: 100,
            qty_pcs: 1000,
            takoyaki_share_pct: 50,
            toppings: [
              { topping_option: 'OCTOPUS', count: 22 },
              { topping_option: 'KEJU', count: 16 },
              { topping_option: 'CAMPUR', count: 12 },
            ],
          },
          {
            label: 'Besar',
            pieces_per_box: 15,
            order_count: 20,
            box_quantity: 40,
            qty_pcs: 600,
            takoyaki_share_pct: 20,
            toppings: [
              { topping_option: 'OCTOPUS', count: 9 },
              { topping_option: 'KEJU', count: 6 },
              { topping_option: 'CAMPUR', count: 5 },
            ],
          },
        ],
        okonomiyaki: {
          label: 'Okonomiyaki',
          pieces_per_box: 1,
          order_count: 28,
          box_quantity: 40,
          qty_pcs: 40,
          product_share_pct: 22,
          toppings: [
            { topping_option: 'OCTOPUS', count: 15 },
            { topping_option: 'KEJU', count: 8 },
            { topping_option: 'CAMPUR', count: 5 },
          ],
        },
      },
      meta,
    },
    '/analytics/trends': {
      data: {
        granularity: 'week',
        points: [
          { week_label: 'Mgg 1', date_range: '12–18 Okt 2026', order_count: 9 },
          { week_label: 'Mgg 2', date_range: '19–25 Okt 2026', order_count: 14 },
        ],
      },
      meta,
    },
  };
}

describe('Integrasi Dashboard Admin ke Kontrak API-16..API-19 (Task 10)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('memanggil keempat endpoint API-16..API-19, memperbarui seluruh kartu pada 2 kombinasi filter bulan/tahun, dan kembali saat Reset', async () => {
    const user = userEvent.setup();
    const getSpy = vi.spyOn(apiClient, 'get').mockImplementation(async (url, config) => {
      const month = config?.params?.month ?? null;
      const year = config?.params?.year ?? 2026;
      const totalOrders = month === 11 && year === 2026 ? 64 : month === 5 && year === 2025 ? 39 : 128;
      const fixtures = buildApiFixture({ totalOrders, month, year });
      return { data: fixtures[url] };
    });

    render(
      <MemoryRouter>
        <DashboardPage useApi />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole('article', { name: 'Kartu Rekap Permintaan' })).toBeInTheDocument();
    });

    expect(getSpy).toHaveBeenCalledWith('/dashboard/summary', { params: { year: 2026 } });
    expect(getSpy).toHaveBeenCalledWith('/analytics/toppings', { params: { year: 2026 } });
    expect(getSpy).toHaveBeenCalledWith('/analytics/products', { params: { year: 2026 } });
    expect(getSpy).toHaveBeenCalledWith('/analytics/trends', { params: { year: 2026 } });

    const recapCard = screen.getByRole('article', { name: 'Kartu Rekap Permintaan' });
    expect(within(recapCard).getByText('128')).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/Rp\s?\d|price_per_box|total_price/i);

    // Kombinasi filter 1: November 2026
    getSpy.mockClear();
    await user.selectOptions(screen.getByLabelText('Filter Bulan'), '11');
    await waitFor(() => {
      expect(within(screen.getByRole('article', { name: 'Kartu Rekap Permintaan' })).getByText('64')).toBeInTheDocument();
    });
    expect(getSpy).toHaveBeenCalledWith('/dashboard/summary', { params: { month: 11, year: 2026 } });

    // Kombinasi filter 2: Mei 2025
    getSpy.mockClear();
    await user.selectOptions(screen.getByLabelText('Filter Bulan'), '5');
    await user.selectOptions(screen.getByLabelText('Filter Tahun'), '2025');
    await waitFor(() => {
      expect(within(screen.getByRole('article', { name: 'Kartu Rekap Permintaan' })).getByText('39')).toBeInTheDocument();
    });
    expect(getSpy).toHaveBeenCalledWith('/analytics/products', { params: { month: 5, year: 2025 } });

    // Tombol Reset kembali ke Semua + 2026
    getSpy.mockClear();
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    await waitFor(() => {
      expect(within(screen.getByRole('article', { name: 'Kartu Rekap Permintaan' })).getByText('128')).toBeInTheDocument();
    });
    expect(getSpy).toHaveBeenCalledWith('/analytics/trends', { params: { year: 2026 } });
  });

  it('menampilkan empty state saat API mengembalikan meta.empty = true', async () => {
    vi.spyOn(apiClient, 'get').mockImplementation(async (url) => {
      const fixtures = buildApiFixture({ totalOrders: 0, empty: true });
      return { data: fixtures[url] };
    });

    render(
      <MemoryRouter>
        <DashboardPage useApi />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole('status', { name: 'Dashboard kosong' })).toBeInTheDocument();
    });
  });

  it('menampilkan pesan gagal informatif saat endpoint mengembalikan 502 ANALYTICS_UNAVAILABLE', async () => {
    vi.spyOn(apiClient, 'get').mockRejectedValue({
      normalized: {
        status: 502,
        code: 'ANALYTICS_UNAVAILABLE',
        message: 'Analytics service unavailable',
      },
    });

    render(
      <MemoryRouter>
        <DashboardPage useApi />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole('alert', { name: 'Gagal memuat analisis' })).toBeInTheDocument();
    });
    expect(screen.getByRole('link', { name: 'Buka Daftar Pesanan' })).toHaveAttribute(
      'href',
      '/admin/orders'
    );
  });
});
