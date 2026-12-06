import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';

describe('Riwayat Perubahan Status Pesanan (Task 6)', () => {
  it('menampilkan riwayat awal beserta waktu dan aktor tanpa menampilkan PII pelanggan di dalam daftar riwayat', () => {
    render(
      <MemoryRouter initialEntries={['/admin/orders/SMY-20261206-K3M9QX']}>
        <AppRoutes />
      </MemoryRouter>
    );

    const historyList = screen.getByLabelText(/Riwayat status pesanan/i);
    expect(within(historyList).getByText(/Dibuat · Diproses/i)).toBeInTheDocument();
    expect(within(historyList).getByText(/Admin Sumoyaki/i)).toBeInTheDocument();
    expect(within(historyList).queryByText(/Rina Maharani/i)).not.toBeInTheDocument();
    expect(within(historyList).queryByText(/081200001201/i)).not.toBeInTheDocument();
  });

  it('menambahkan entri riwayat baru dengan status sebelum, status sesudah, dan alasan saat status berubah', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/admin/orders/SMY-20261206-K3M9QX']}>
        <AppRoutes />
      </MemoryRouter>
    );

    await user.type(
      screen.getByLabelText(/Alasan perubahan status/i),
      'Pesanan selesai diserahkan'
    );
    await user.click(screen.getByRole('button', { name: /Tandai Selesai/i }));

    const historyList = screen.getByLabelText(/Riwayat status pesanan/i);
    expect(within(historyList).getByText(/Diproses → Selesai/i)).toBeInTheDocument();
    expect(within(historyList).getByText(/Pesanan selesai diserahkan/i)).toBeInTheDocument();
  });

  it('tidak menambah entri riwayat baru ketika simulasi error server terjadi', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/admin/orders/SMY-20261206-K3M9QX']}>
        <AppRoutes />
      </MemoryRouter>
    );

    await user.click(screen.getByLabelText(/Simulasi error server/i));
    await user.click(screen.getByRole('button', { name: /Tandai Selesai/i }));

    const historyList = screen.getByLabelText(/Riwayat status pesanan/i);
    expect(within(historyList).queryByText(/Diproses → Selesai/i)).not.toBeInTheDocument();
  });
});
