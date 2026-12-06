import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';

describe('Halaman Formulir Catat Pesanan (Task 1)', () => {
  it('merender kerangka formulir Catat Pesanan dengan multi-item dan tanpa field harga', () => {
    render(
      <MemoryRouter initialEntries={['/admin/orders/new']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: /Tambah Pesanan Baru/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/Nama pelanggan/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Nomor WhatsApp/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Tanggal pemenuhan/i)).toBeInTheDocument();
    expect(screen.getByTestId('order-item-row-0')).toBeInTheDocument();

    // Tambah baris item kedua
    fireEvent.click(screen.getByRole('button', { name: /Tambah Baris Item/i }));
    expect(screen.getByTestId('order-item-row-1')).toBeInTheDocument();

    // Hapus baris item kedua
    fireEvent.click(screen.getByRole('button', { name: /Hapus Item 2/i }));
    expect(screen.queryByTestId('order-item-row-1')).not.toBeInTheDocument();

    // Pastikan tidak ada kolom atau label harga (price_per_box / total_price / Rp)
    expect(screen.queryByText(/harga per box/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/total harga/i)).not.toBeInTheDocument();
  });
});
