import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';
import { simulateUpdateOrderStatus, validateOrderStatusTransition } from '../utils/mockOrderService';

describe('Kontrol Ubah Status dengan Simulasi Error (Task 2)', () => {
  it('mengubah status pesanan Diproses menjadi Selesai dan mengunci kontrol setelah final', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/admin/orders/SMY-20261206-K3M9QX']}>
        <AppRoutes />
      </MemoryRouter>
    );

    const reasonInput = screen.getByLabelText(/Alasan perubahan status/i);
    await user.type(reasonInput, 'Pesanan sudah diambil pelanggan');

    await user.click(screen.getByRole('button', { name: /Tandai Selesai/i }));

    expect(screen.getByRole('status')).toHaveTextContent(/berhasil diperbarui menjadi Selesai/i);
    const statusCard = screen.getByTestId('status-summary-card');
    expect(within(statusCard).getByText('Selesai')).toBeInTheDocument();
    expect(within(statusCard).getByText(/Status terminal · tidak dapat diubah/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Status Terkunci/i })).toBeDisabled();
  });

  it('menampilkan pesan error saat simulasi error aktif dan mempertahankan status sebelumnya', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/admin/orders/SMY-20261206-K3M9QX']}>
        <AppRoutes />
      </MemoryRouter>
    );

    await user.click(screen.getByLabelText(/Simulasi error server/i));
    await user.click(screen.getByRole('button', { name: /Tandai Selesai/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/Simulasi gagal/i);
    const statusCard = screen.getByTestId('status-summary-card');
    expect(within(statusCard).getByText('Diproses')).toBeInTheDocument();
  });

  it('menolak transisi dari status terminal Selesai dan Dibatalkan pada helper validasi', () => {
    expect(validateOrderStatusTransition('SELESAI', 'DIBATALKAN').valid).toBe(false);
    expect(validateOrderStatusTransition('DIBATALKAN', 'SELESAI').valid).toBe(false);

    const cancelledOrder = { id: '1', order_code: 'SMY-1', status: 'DIBATALKAN' };
    const result = simulateUpdateOrderStatus(cancelledOrder, 'SELESAI');
    expect(result.ok).toBe(false);
    expect(result.code).toBe('TERMINAL_STATUS_LOCKED');
  });
});
