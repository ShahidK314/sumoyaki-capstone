import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, within, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AdminShell from '../components/layout/AdminShell';

const EXPECTED_ORDER = [
  { label: 'Daftar Pesanan', href: '/admin/orders' },
  { label: 'Catat Pesanan', href: '/admin/orders/new' },
  { label: 'Dashboard', href: '/admin/dashboard' },
  { label: 'Input Cepat Chat AI', href: '/admin/ai-extract' },
  { label: 'Analisis', href: '/admin/analytics' },
];

describe('Kerangka Area Admin dan Lima Menu Navigasi', () => {
  it('menampilkan lima menu tujuan pada urutan operasional terbaru di desktop sidebar dan navigasi mobile serta menandai menu aktif', () => {
    render(
      <MemoryRouter initialEntries={['/admin/dashboard']}>
        <AdminShell title="Dashboard Analisis" subtitle="Ringkasan operasional Sumoyaki">
          <div>Konten Admin</div>
        </AdminShell>
      </MemoryRouter>
    );

    const desktopNav = screen.getByLabelText(/Navigasi Admin/i);
    const mobileNav = screen.getByLabelText(/Navigasi Bawah Mobile/i);

    const desktopLinks = within(desktopNav).getAllByRole('link');
    expect(desktopLinks).toHaveLength(5);
    expect(desktopLinks.map((el) => el.textContent.trim())).toEqual(
      EXPECTED_ORDER.map((item) => item.label)
    );
    expect(desktopLinks.map((el) => el.getAttribute('href'))).toEqual(
      EXPECTED_ORDER.map((item) => item.href)
    );

    const mobileLinks = within(mobileNav).getAllByRole('link');
    expect(mobileLinks).toHaveLength(5);
    expect(mobileLinks.map((el) => el.getAttribute('href'))).toEqual(
      EXPECTED_ORDER.map((item) => item.href)
    );

    expect(within(desktopNav).getByRole('link', { name: /Dashboard/i })).toHaveAttribute(
      'aria-current',
      'page'
    );
  });

  it('membuka dan menutup drawer sidebar mobile dengan urutan lima menu yang selaras', () => {
    render(
      <MemoryRouter initialEntries={['/admin/orders']}>
        <AdminShell title="Daftar Pesanan" subtitle="Kelola pesanan aktif">
          <div>Konten Pesanan</div>
        </AdminShell>
      </MemoryRouter>
    );

    expect(screen.queryByLabelText(/Drawer Navigasi Admin/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Buka menu navigasi/i }));

    const drawer = screen.getByLabelText(/Drawer Navigasi Admin/i);
    const drawerLinks = within(drawer).getAllByRole('link');
    expect(drawerLinks.map((el) => el.textContent.trim())).toEqual(
      EXPECTED_ORDER.map((item) => item.label)
    );
    expect(drawerLinks.map((el) => el.getAttribute('href'))).toEqual(
      EXPECTED_ORDER.map((item) => item.href)
    );
    expect(within(drawer).getByRole('link', { name: /Daftar Pesanan/i })).toHaveAttribute(
      'aria-current',
      'page'
    );

    fireEvent.click(screen.getByRole('button', { name: /Tutup menu navigasi/i }));
    expect(screen.queryByLabelText(/Drawer Navigasi Admin/i)).not.toBeInTheDocument();
  });
});
