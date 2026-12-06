import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';

describe('Aksi Batalkan Pesanan (Task 5)', () => {
  it('membatalkan pesanan Diproses setelah konfirmasi tanpa mengubah status pembayaran Lunas', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/admin/orders/SMY-20261205-T7B2LD']}>
        <AppRoutes />
      </MemoryRouter>
    );

    await user.click(screen.getByRole('button', { name: /Batalkan Pesanan/i }));

    const confirmBox = screen.getByTestId('cancel-confirmation-box');
    expect(confirmBox).toBeInTheDocument();

    await user.click(within(confirmBox).getByRole('button', { name: /Ya, Batalkan Pesanan/i }));

    expect(screen.getByRole('status')).toHaveTextContent(/Pesanan berhasil dibatalkan/i);
    expect(within(screen.getByTestId('status-summary-card')).getByText('Dibatalkan')).toBeInTheDocument();
    expect(within(screen.getByTestId('payment-summary-card')).getByText('Lunas')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Status Terkunci/i })).toBeDisabled();
  });

  it('mempertahankan status Diproses jika konfirmasi pembatalan dibatalkan', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/admin/orders/SMY-20261206-K3M9QX']}>
        <AppRoutes />
      </MemoryRouter>
    );

    await user.click(screen.getByRole('button', { name: /Batalkan Pesanan/i }));
    await user.click(screen.getByRole('button', { name: /^Kembali$/i }));

    expect(screen.queryByTestId('cancel-confirmation-box')).not.toBeInTheDocument();
    expect(within(screen.getByTestId('status-summary-card')).getByText('Diproses')).toBeInTheDocument();
  });

  it('tidak menampilkan tombol Batalkan Pesanan pada pesanan berstatus Selesai', () => {
    render(
      <MemoryRouter initialEntries={['/admin/orders/SMY-20261205-H4N8WP']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.queryByRole('button', { name: /Batalkan Pesanan/i })).not.toBeInTheDocument();
  });
});
