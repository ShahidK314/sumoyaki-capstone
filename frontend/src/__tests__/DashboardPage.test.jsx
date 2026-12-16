import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';
import DashboardPage from '../pages/DashboardPage';
import AnalyticsPage from '../pages/AnalyticsPage';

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

describe('Halaman Dashboard & Analisis Admin (Task 1)', () => {
  it('merender rute /admin/dashboard berfokus operasional harian dengan Ringkasan Produksi & Pintasan Cepat tanpa field harga maupun Polos/Sosis', () => {
    render(
      <MemoryRouter initialEntries={['/admin/dashboard']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(
      screen.getAllByText('Ringkasan operasional & status pesanan Sumoyaki').length
    ).toBeGreaterThan(0);

    const grid = screen.getByTestId('dashboard-bento-grid');
    expect(grid.className).toContain('grid-cols-1');
    expect(grid.className).toContain('md:grid-cols-2');
    expect(grid.className).toContain('xl:grid-cols-3');

    expect(screen.getByRole('article', { name: 'Kartu Rekap Permintaan' })).toBeInTheDocument();
    expect(screen.getByRole('article', { name: 'Kartu Status Pembayaran' })).toBeInTheDocument();

    const prodCard = screen.getByRole('article', {
      name: 'Kartu Ringkasan Produksi dan Pintasan Cepat',
    });
    expect(prodCard).toBeInTheDocument();
    expect(within(prodCard).getByText('412')).toBeInTheDocument();
    expect(within(prodCard).getByText('3.228')).toBeInTheDocument();
    expect(within(prodCard).getByText('Takoyaki Sedang (10 pcs)')).toBeInTheDocument();

    expect(within(prodCard).getByRole('link', { name: /Daftar Pesanan/i })).toHaveAttribute(
      'href',
      '/admin/orders'
    );
    expect(within(prodCard).getByRole('link', { name: /Catat Pesanan/i })).toHaveAttribute(
      'href',
      '/admin/orders/new'
    );
    expect(within(prodCard).getByRole('link', { name: /Input Cepat Chat AI/i })).toHaveAttribute(
      'href',
      '/admin/ai-extract'
    );
    expect(within(prodCard).getByRole('link', { name: /Analisis Lengkap/i })).toHaveAttribute(
      'href',
      '/admin/analytics'
    );

    // Bagian analitik mendalam hanya tampil di /admin/analytics
    expect(screen.queryByRole('article', { name: 'Kartu Kecil' })).not.toBeInTheDocument();
    expect(screen.queryByRole('article', { name: 'Kartu Okonomiyaki' })).not.toBeInTheDocument();
    expect(
      screen.queryByRole('article', { name: 'Grafik Tren Permintaan Mingguan' })
    ).not.toBeInTheDocument();

    const bodyText = document.body.textContent || '';
    expect(bodyText).not.toMatch(/Rp\s?\d|price_per_box|total_price|Polos|Sosis/i);
  });

  it('merender rute /admin/analytics berfokus analitik mendalam: tren mingguan penuh, 3 ukuran Takoyaki, Okonomiyaki, dan Proporsi Topping & Rekomendasi Stok', () => {
    render(
      <MemoryRouter initialEntries={['/admin/analytics']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getAllByText('Analisis Permintaan').length).toBeGreaterThan(0);
    expect(
      screen.getAllByText('Distribusi ukuran box, rincian topping, dan tren mingguan Sumoyaki')
        .length
    ).toBeGreaterThan(0);

    const grid = screen.getByTestId('analytics-bento-grid');
    expect(grid.className).toContain('xl:grid-cols-3');

    const trendCard = screen.getByRole('article', { name: 'Grafik Tren Permintaan Mingguan' });
    expect(trendCard).toHaveClass('xl:col-span-3');
    expect(within(trendCard).getByText('8 minggu')).toBeInTheDocument();
    expect(within(trendCard).getByText(/12,5 pesanan/i)).toBeInTheDocument();
    expect(within(trendCard).getByText('Mgg 6')).toBeInTheDocument();

    expect(screen.getByRole('article', { name: 'Kartu Kecil' })).toBeInTheDocument();
    expect(screen.getByRole('article', { name: 'Kartu Sedang' })).toBeInTheDocument();
    expect(screen.getByRole('article', { name: 'Kartu Besar' })).toBeInTheDocument();

    const okoCard = screen.getByRole('article', { name: 'Kartu Okonomiyaki' });
    expect(within(okoCard).getByText('1 pcs / box')).toBeInTheDocument();
    expect(within(okoCard).getByText('Porsi Produk')).toBeInTheDocument();

    const toppingRecCard = screen.getByRole('article', {
      name: 'Kartu Proporsi Topping dan Rekomendasi Stok',
    });
    expect(toppingRecCard).toBeInTheDocument();
    expect(
      within(toppingRecCard).getByText('Rekomendasi Prioritas Stok Bahan Baku')
    ).toBeInTheDocument();
    expect(within(toppingRecCard).getByText('Octopus')).toHaveStyle({
      backgroundColor: '#E8EEF7',
      color: '#1E3A8A',
    });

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

  it('menerapkan token warna topping Octopus #1E3A8A dan latar badge #E8EEF7 serta status pembayaran mencakup pesanan Dibatalkan', () => {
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

    const paymentCard = screen.getByRole('article', { name: 'Kartu Status Pembayaran' });
    expect(within(paymentCard).getByText(/termasuk 4 Dibatalkan/i)).toBeInTheDocument();
  });

  it('menampilkan skeleton loading saat isLoading bernilai true pada Dashboard maupun Analisis', () => {
    const { unmount } = render(
      <MemoryRouter>
        <DashboardPage isLoading />
      </MemoryRouter>
    );
    expect(screen.getByRole('status', { name: 'Memuat ringkasan dashboard' })).toBeInTheDocument();
    unmount();

    render(
      <MemoryRouter>
        <AnalyticsPage isLoading />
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
