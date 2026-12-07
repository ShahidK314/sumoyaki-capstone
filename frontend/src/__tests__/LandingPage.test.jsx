import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import LandingPage from '../pages/LandingPage';

describe('Halaman Pengenalan Sumoyaki Dua Aksi', () => {
  it('menampilkan penjelasan aplikasi, dua aksi utama, dan ringkasan fitur tanpa menu admin atau harga', () => {
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', {
        name: /Pesanan Sumoyaki tercatat rapi, dari chat sampai selesai/i,
      })
    ).toBeInTheDocument();

    expect(screen.getByRole('link', { name: /Masuk sebagai Pelanggan/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Login Admin/i })).toBeInTheDocument();

    expect(screen.getByText(/Input Cepat Chat AI/i)).toBeInTheDocument();
    expect(screen.getByText(/Rekap Produksi Rapi/i)).toBeInTheDocument();
    expect(screen.getByText(/Lacak Status Pelanggan/i)).toBeInTheDocument();

    expect(screen.queryByRole('navigation', { name: /Navigasi Admin/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/Rp\s*\d/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Polos|Sosis/i)).not.toBeInTheDocument();
  });
});
