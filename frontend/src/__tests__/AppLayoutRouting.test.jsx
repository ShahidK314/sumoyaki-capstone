import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';
import AppErrorBoundary from '../components/layout/AppErrorBoundary';

function BrokenComponent() {
  throw new Error('Detail teknis internal yang tidak boleh bocor');
}

describe('Fondasi Layout Utama, Routing, 404, dan Error Boundary', () => {
  it('menampilkan halaman 404 ramah pengguna dalam Bahasa Indonesia untuk rute yang tidak dikenal', () => {
    render(
      <MemoryRouter initialEntries={['/halaman-yang-tidak-ada']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', { name: /Halaman Tidak Ditemukan/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Kembali ke Beranda/i })).toHaveAttribute('href', '/');
    expect(screen.getAllByRole('link', { name: /Lacak Pesanan/i })[0]).toHaveAttribute(
      'href',
      '/lacak'
    );
    expect(screen.queryByRole('link', { name: /Catat Pesanan/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/Rp\s*\d/i)).not.toBeInTheDocument();
  });

  it('mengarahkan rute alias /pelanggan dan /track ke tujuan yang benar', () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={['/pelanggan']}>
        <AppRoutes />
      </MemoryRouter>
    );
    expect(
      screen.getByRole('heading', {
        name: /Pesanan Sumoyaki tercatat rapi, dari chat sampai selesai/i,
      })
    ).toBeInTheDocument();
    unmount();

    render(
      <MemoryRouter initialEntries={['/track']}>
        <AppRoutes />
      </MemoryRouter>
    );
    expect(
      screen.getByRole('heading', { name: /Lacak Status Pesanan Sumoyaki/i })
    ).toBeInTheDocument();
  });

  it('menangkap error tak terduga dengan AppErrorBoundary tanpa membocorkan detail teknis', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <AppErrorBoundary>
        <BrokenComponent />
      </AppErrorBoundary>
    );

    expect(
      screen.getByRole('heading', { name: /Terjadi kendala saat memuat halaman/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Kembali ke Beranda/i })).toBeInTheDocument();
    expect(
      screen.queryByText(/Detail teknis internal yang tidak boleh bocor/i)
    ).not.toBeInTheDocument();

    consoleSpy.mockRestore();
  });
});
