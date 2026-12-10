import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AppRoutes } from '../App';
import OrderDetailPage from '../pages/OrderDetailPage';

describe('Halaman Detail Pesanan (Data Tiruan)', () => {
  it('menampilkan rincian lengkap pesanan termasuk item, ukuran box, jumlah box, total pcs, topping, riwayat, dan tombol ubah', () => {
    render(
      <MemoryRouter initialEntries={['/admin/orders/SMY-20261206-K3M9QX']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: 'Rina Maharani' })).toBeInTheDocument();
    expect(screen.getByText('081200001201')).toBeInTheDocument();
    expect(screen.getByText('SMY-20261206-K3M9QX')).toBeInTheDocument();
    expect(screen.getAllByText('Diproses').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Belum Dibayar').length).toBeGreaterThanOrEqual(1);

    const item0 = screen.getByTestId('detail-item-0');
    expect(within(item0).getByText('Takoyaki')).toBeInTheDocument();
    expect(within(item0).getByText('Box isi 10 pcs')).toBeInTheDocument();
    expect(within(item0).getByText('2 box')).toBeInTheDocument();
    expect(within(item0).getByText('20 pcs')).toBeInTheDocument();
    expect(within(item0).getByText('Octopus')).toBeInTheDocument();

    const item1 = screen.getByTestId('detail-item-1');
    expect(within(item1).getByText('Okonomiyaki')).toBeInTheDocument();
    expect(within(item1).getByText('1 pcs / box')).toBeInTheDocument();
    expect(within(item1).getByText('1 box')).toBeInTheDocument();
    expect(within(item1).getByText('1 pcs')).toBeInTheDocument();
    expect(within(item1).getByText('Keju')).toBeInTheDocument();

    expect(screen.getByLabelText(/Riwayat status pesanan/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Ubah Pesanan/i })).toHaveAttribute(
      'href',
      '/admin/orders/SMY-20261206-K3M9QX/edit'
    );
    expect(screen.queryByText(/Rp\s*\d/i)).not.toBeInTheDocument();
  });

  it('menonaktifkan tombol ubah untuk pesanan dengan status final dan menampilkan pesan bila kode tidak ditemukan', () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={['/admin/orders/SMY-20261205-H4N8WP']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByText(/Status Final · Tidak Dapat Diubah/i)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Ubah Pesanan/i })).not.toBeInTheDocument();

    unmount();

    render(
      <MemoryRouter initialEntries={['/admin/orders/SMY-TIDAK-ADA']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: /Pesanan tidak ditemukan/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Kembali ke Daftar Pesanan/i })).toHaveAttribute(
      'href',
      '/admin/orders'
    );
  });

  it('memuat detail pesanan dari API berdasarkan order_code saat mode API aktif', async () => {
    const fetchOrderMock = vi.fn().mockResolvedValue({
      id: '550e8400-e29b-41d4-a716-446655440099',
      order_code: 'SMY-20261210-SYCQJU',
      customer_name: 'Siti Rahma',
      customer_whatsapp: '081234567899',
      status: 'DIPROSES',
      payment_status: 'BELUM_DIBAYAR',
      fulfillment_date: '2026-12-11',
      source: 'AI',
      notes: 'antar sore',
      items: [
        {
          id: 'item-api-1',
          product_type: 'TAKOYAKI',
          box_quantity: 2,
          pieces_per_box: 10,
          qty_pcs: 20,
          topping_option: 'CAMPUR',
        },
      ],
      status_logs: [
        {
          previous_status: null,
          new_status: 'DIPROSES',
          changed_at: '2026-12-10T10:00:00.000Z',
          changed_by: 'Owner Arik',
        },
      ],
    });

    render(
      <MemoryRouter initialEntries={['/admin/orders/SMY-20261210-SYCQJU']}>
        <Routes>
          <Route
            path="/admin/orders/:orderCode"
            element={<OrderDetailPage useApi fetchOrder={fetchOrderMock} />}
          />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByRole('heading', { name: 'Siti Rahma' })).toBeInTheDocument();
    expect(screen.getByText('SMY-20261210-SYCQJU')).toBeInTheDocument();
    expect(fetchOrderMock).toHaveBeenCalledWith(
      'SMY-20261210-SYCQJU',
      expect.objectContaining({ signal: expect.any(AbortSignal) })
    );
  });
});
