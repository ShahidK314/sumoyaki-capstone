import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';
import DashboardPage from '../pages/DashboardPage';

vi.mock('recharts', async () => {
  const actual = await vi.importActual('recharts');
  return {
    ...actual,
    ResponsiveContainer: ({ children }) => (
      <div data-testid="recharts-responsive-container" style={{ width: 640, height: 220 }}>
        {children}
      </div>
    ),
  };
});

describe('Halaman Dashboard Admin (Task 1)', () => {
  it('merender rute /admin/dashboard dengan tata letak bento grid 3 baris tanpa field harga maupun Polos/Sosis', () => {
    render(
      <MemoryRouter initialEntries={['/admin/dashboard']}>
        <AppRoutes />
      </MemoryRouter>
    );

    const grid = screen.getByTestId('dashboard-bento-grid');
    expect(grid.className).toContain('grid-cols-1');
    expect(grid.className).toContain('md:grid-cols-2');
    expect(grid.className).toContain('xl:grid-cols-3');

    expect(screen.getByRole('article', { name: 'Kartu Rekap Permintaan' })).toBeInTheDocument();
    expect(screen.getByRole('article', { name: 'Kartu Status Pembayaran' })).toBeInTheDocument();
    expect(screen.getByRole('article', { name: 'Kartu Kecil' })).toBeInTheDocument();
    expect(screen.getByRole('article', { name: 'Kartu Sedang' })).toBeInTheDocument();
    expect(screen.getByRole('article', { name: 'Kartu Besar' })).toBeInTheDocument();
    expect(screen.getByRole('article', { name: 'Kartu Okonomiyaki' })).toBeInTheDocument();
    expect(screen.getByRole('article', { name: 'Grafik Tren Permintaan Mingguan' })).toBeInTheDocument();

    const bodyText = document.body.textContent || '';
    expect(bodyText).not.toMatch(/Rp\s?\d|price_per_box|total_price|Polos|Sosis/i);
  });

  it('hanya menyediakan filter Bulan, Tahun, dan Reset tanpa dropdown Produk atau Topping', () => {
    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    );

    const filterSection = screen.getByRole('region', { name: 'Filter Dashboard' });
    const selects = within(filterSection).getAllByRole('combobox');
    expect(selects).toHaveLength(2);
    expect(within(filterSection).getByLabelText('Filter Bulan')).toBeInTheDocument();
    expect(within(filterSection).getByLabelText('Filter Tahun')).toBeInTheDocument();
    expect(within(filterSection).getByRole('button', { name: 'Reset' })).toBeInTheDocument();
    expect(
      within(filterSection).getByText('Pesanan Dibatalkan tidak dihitung dalam metrik permintaan.')
    ).toBeInTheDocument();
  });

  it('menerapkan token warna topping Octopus #1E3A8A dan latar badge #E8EEF7 serta kartu Okonomiyaki 1 pcs/box', () => {
    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    );

    const recapCard = screen.getByRole('article', { name: 'Kartu Rekap Permintaan' });
    const octopusBadge = within(recapCard).getByText('Octopus');
    expect(octopusBadge).toHaveStyle({
      backgroundColor: '#E8EEF7',
      color: '#1E3A8A',
    });

    const okoCard = screen.getByRole('article', { name: 'Kartu Okonomiyaki' });
    expect(within(okoCard).getByText('1 pcs / box')).toBeInTheDocument();
    expect(within(okoCard).getByText('Porsi Produk')).toBeInTheDocument();

    const paymentCard = screen.getByRole('article', { name: 'Kartu Status Pembayaran' });
    expect(within(paymentCard).getByText(/termasuk 4 Dibatalkan/i)).toBeInTheDocument();
  });

  it('menampilkan skeleton loading saat isLoading bernilai true', () => {
    render(
      <MemoryRouter>
        <DashboardPage isLoading />
      </MemoryRouter>
    );

    expect(screen.getByRole('status', { name: 'Memuat ringkasan dashboard' })).toBeInTheDocument();
  });

  it('memperbarui angka saat filter Bulan/Tahun diubah dan kembali ke awal saat Reset ditekan', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    );

    const recapCard = screen.getByRole('article', { name: 'Kartu Rekap Permintaan' });
    expect(within(recapCard).getByText('214')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Filter Bulan'), '11');
    expect(within(recapCard).queryByText('214')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(within(recapCard).getByText('214')).toBeInTheDocument();
  });
});
