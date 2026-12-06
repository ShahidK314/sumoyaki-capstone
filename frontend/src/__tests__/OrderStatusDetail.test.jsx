import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';

describe('Halaman Detail Status Pesanan (Data Tiruan)', () => {
  it('menampilkan panel detail status dan pembayaran terpisah untuk pesanan Diproses melalui rute /status', () => {
    render(
      <MemoryRouter initialEntries={['/admin/orders/SMY-20261206-K3M9QX/status']}>
        <AppRoutes />
      </MemoryRouter>
    );

    const section = screen.getByTestId('order-status-detail-section');
    expect(within(section).getByText('Detail Status Pesanan')).toBeInTheDocument();
    expect(within(section).getByText('Input Manual Admin')).toBeInTheDocument();

    const statusCard = within(section).getByTestId('status-summary-card');
    expect(within(statusCard).getByText('Diproses')).toBeInTheDocument();
    expect(within(statusCard).getByText(/Pesanan aktif diproses/i)).toBeInTheDocument();
    expect(within(statusCard).queryByText(/Status terminal/i)).not.toBeInTheDocument();

    const paymentCard = within(section).getByTestId('payment-summary-card');
    expect(within(paymentCard).getByText('Belum Dibayar')).toBeInTheDocument();
    expect(screen.queryByText(/Rp\s*\d/i)).not.toBeInTheDocument();
  });

  it('menampilkan penanda status terminal untuk pesanan Selesai dan Dibatalkan', () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={['/admin/orders/SMY-20261205-H4N8WP/status']}>
        <AppRoutes />
      </MemoryRouter>
    );

    const selesaiCard = screen.getByTestId('status-summary-card');
    expect(within(selesaiCard).getByText('Selesai')).toBeInTheDocument();
    expect(within(selesaiCard).getByText(/Status terminal · tidak dapat diubah/i)).toBeInTheDocument();

    unmount();

    render(
      <MemoryRouter initialEntries={['/admin/orders/SMY-20261203-Q2V6JA/status']}>
        <AppRoutes />
      </MemoryRouter>
    );

    const batalCard = screen.getByTestId('status-summary-card');
    expect(within(batalCard).getByText('Dibatalkan')).toBeInTheDocument();
    expect(within(batalCard).getByText(/Status terminal · tidak dapat diubah/i)).toBeInTheDocument();
  });
});
