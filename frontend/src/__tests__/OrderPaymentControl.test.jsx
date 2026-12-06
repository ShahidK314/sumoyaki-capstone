import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';

describe('Kontrol Status Pembayaran Terpisah (Task 3)', () => {
  it('mengubah status pembayaran Belum Dibayar menjadi Lunas tanpa mengubah status pesanan', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/admin/orders/SMY-20261206-K3M9QX']}>
        <AppRoutes />
      </MemoryRouter>
    );

    const paymentControl = screen.getByTestId('payment-status-control');
    await user.click(within(paymentControl).getByRole('button', { name: /Tandai Lunas/i }));

    expect(within(paymentControl).getByRole('status')).toHaveTextContent(
      /Status pembayaran diperbarui menjadi Lunas/i
    );
    const paymentCard = screen.getByTestId('payment-summary-card');
    expect(within(paymentCard).getByText('Lunas')).toBeInTheDocument();

    const statusCard = screen.getByTestId('status-summary-card');
    expect(within(statusCard).getByText('Diproses')).toBeInTheDocument();
  });

  it('tetap mengizinkan pembaruan status pembayaran pada pesanan berstatus Dibatalkan', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/admin/orders/SMY-20261203-Q2V6JA']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByRole('button', { name: /Status Terkunci/i })).toBeDisabled();

    const paymentControl = screen.getByTestId('payment-status-control');
    const lunasBtn = within(paymentControl).getByRole('button', { name: /Tandai Lunas/i });
    expect(lunasBtn).not.toBeDisabled();

    await user.click(lunasBtn);
    const paymentCard = screen.getByTestId('payment-summary-card');
    expect(within(paymentCard).getByText('Lunas')).toBeInTheDocument();
    expect(within(screen.getByTestId('status-summary-card')).getByText('Dibatalkan')).toBeInTheDocument();
  });
});
