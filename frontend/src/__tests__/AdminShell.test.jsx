import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AdminShell from '../components/layout/AdminShell';

describe('Kerangka Area Admin dan Lima Menu Navigasi', () => {
  it('menampilkan lima menu tujuan pada navigasi desktop dan mobile serta menandai menu aktif', () => {
    render(
      <MemoryRouter initialEntries={['/admin/dashboard']}>
        <AdminShell title="Dashboard Analisis" subtitle="Ringkasan operasional Sumoyaki">
          <div>Konten Admin</div>
        </AdminShell>
      </MemoryRouter>
    );

    const desktopNav = screen.getByLabelText(/Navigasi Admin/i);
    const mobileNav = screen.getByLabelText(/Navigasi Bawah Mobile/i);

    expect(within(desktopNav).getByRole('link', { name: /Dashboard/i })).toHaveAttribute(
      'href',
      '/admin/dashboard'
    );
    expect(within(desktopNav).getByRole('link', { name: /Catat Pesanan/i })).toHaveAttribute(
      'href',
      '/admin/orders/new'
    );
    expect(within(desktopNav).getByRole('link', { name: /Daftar Pesanan/i })).toHaveAttribute(
      'href',
      '/admin/orders'
    );
    expect(within(desktopNav).getByRole('link', { name: /Input Cepat Chat AI/i })).toHaveAttribute(
      'href',
      '/admin/ai-extract'
    );
    expect(within(desktopNav).getByRole('link', { name: /Analisis/i })).toHaveAttribute(
      'href',
      '/admin/analytics'
    );

    expect(within(mobileNav).getAllByRole('link')).toHaveLength(5);
    expect(within(desktopNav).getByRole('link', { name: /Dashboard/i })).toHaveAttribute(
      'aria-current',
      'page'
    );
  });
});
