import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';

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
});
