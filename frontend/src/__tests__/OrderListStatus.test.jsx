import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import OrdersPage from '../pages/OrdersPage';

describe('Tampilan Status di Daftar Pesanan (Task 4)', () => {
  it('menampilkan badge status pesanan, status pembayaran, dan tautan Kelola Status pada setiap kartu pesanan', () => {
    render(
      <MemoryRouter initialEntries={['/admin/orders']}>
        <OrdersPage />
      </MemoryRouter>
    );

    const activeCard = screen.getByTestId('order-card-SMY-20261206-K3M9QX');
    expect(within(activeCard).getByLabelText('Status pesanan: Diproses')).toBeInTheDocument();
    expect(within(activeCard).getByLabelText('Status pembayaran: Belum Dibayar')).toBeInTheDocument();
    expect(within(activeCard).getByRole('link', { name: /Kelola Status/i })).toHaveAttribute(
      'href',
      '/admin/orders/SMY-20261206-K3M9QX/status'
    );

    const completedCard = screen.getByTestId('order-card-SMY-20261205-H4N8WP');
    expect(within(completedCard).getByLabelText('Status pesanan: Selesai')).toBeInTheDocument();
    expect(within(completedCard).getByLabelText('Status pembayaran: Lunas')).toBeInTheDocument();

    const cancelledCard = screen.getByTestId('order-card-SMY-20261203-Q2V6JA');
    expect(within(cancelledCard).getByLabelText('Status pesanan: Dibatalkan')).toBeInTheDocument();
    expect(
      within(cancelledCard).getByText(/Dikecualikan dari metrik permintaan/i)
    ).toBeInTheDocument();
  });
});
