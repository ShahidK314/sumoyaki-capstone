import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';

describe('Pintu Masuk Pelacakan dari Halaman Pelanggan', () => {
  it('menampilkan halaman pelanggan/pengenalan di / tanpa menu admin maupun field harga', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', {
        name: /Pesanan Sumoyaki tercatat rapi, dari chat sampai selesai/i,
      })
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Masuk sebagai Pelanggan/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Lacak Pesanan/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Login Admin/i })).toBeInTheDocument();

    // Tidak ada menu navigasi admin atau nominal harga
    expect(screen.queryByRole('link', { name: /Catat Pesanan/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/Rp\s*\d/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/price_per_box|total_price/i)).not.toBeInTheDocument();
  });

  it('mengarahkan pelanggan dari tombol Masuk sebagai Pelanggan ke halaman /lacak tanpa login', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('link', { name: /Masuk sebagai Pelanggan/i }));

    expect(
      screen.getByRole('heading', { name: /Lacak Status Pesanan Sumoyaki/i })
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/Kode Pesanan/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Nomor WhatsApp/i)).toBeInTheDocument();
  });

  it('mengarahkan pelanggan dari pintasan header Lacak Pesanan ke /lacak dan dapat kembali ke beranda', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('link', { name: /Lacak Pesanan/i }));
    expect(
      screen.getByRole('heading', { name: /Lacak Status Pesanan Sumoyaki/i })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: /Beranda Sumoyaki/i }));
    expect(
      screen.getByRole('heading', {
        name: /Pesanan Sumoyaki tercatat rapi, dari chat sampai selesai/i,
      })
    ).toBeInTheDocument();
  });
});
