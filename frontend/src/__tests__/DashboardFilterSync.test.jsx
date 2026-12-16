import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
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

describe('Sinkronisasi Filter Aktif ke Seluruh Komponen Dashboard & Analisis (Task 8)', () => {
  it('memperbarui kartu operasional Dashboard (Rekap Permintaan, Status Pembayaran, Ringkasan Produksi) serentak saat Bulan/Tahun diubah lalu di-Reset', async () => {
    const user = userEvent.setup();
    const onFilterChange = vi.fn();

    render(
      <MemoryRouter>
        <DashboardPage onFilterChange={onFilterChange} />
      </MemoryRouter>
    );

    const grid = screen.getByTestId('dashboard-bento-grid');
    expect(grid).toHaveAttribute('data-active-period', 'ALL-2026');

    const recapCard = screen.getByRole('article', { name: 'Kartu Rekap Permintaan' });
    const paymentCard = screen.getByRole('article', { name: 'Kartu Status Pembayaran' });
    const prodCard = screen.getByRole('article', {
      name: 'Kartu Ringkasan Produksi dan Pintasan Cepat',
    });

    // Nilai awal (ALL - 2026)
    expect(within(recapCard).getByText('214')).toBeInTheDocument();
    expect(within(paymentCard).getByText('218')).toBeInTheDocument();
    expect(within(prodCard).getByText('412')).toBeInTheDocument();

    // Ubah filter Bulan ke November ('11')
    await user.selectOptions(screen.getByLabelText('Filter Bulan'), '11');
    expect(onFilterChange).toHaveBeenLastCalledWith({ month: '11', year: '2026' });
    expect(grid).toHaveAttribute('data-active-period', '11-2026');

    expect(within(recapCard).queryByText('214')).not.toBeInTheDocument();
    expect(within(paymentCard).queryByText('218')).not.toBeInTheDocument();
    expect(within(prodCard).queryByText('412')).not.toBeInTheDocument();

    // Ubah filter Tahun ke 2025
    await user.selectOptions(screen.getByLabelText('Filter Tahun'), '2025');
    expect(onFilterChange).toHaveBeenLastCalledWith({ month: '11', year: '2025' });
    expect(grid).toHaveAttribute('data-active-period', '11-2025');

    // Tekan Reset -> seluruh komponen kembali serentak ke ALL-2026
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(onFilterChange).toHaveBeenLastCalledWith({ month: 'ALL', year: '2026' });
    expect(grid).toHaveAttribute('data-active-period', 'ALL-2026');

    expect(within(recapCard).getByText('214')).toBeInTheDocument();
    expect(within(paymentCard).getByText('218')).toBeInTheDocument();
    expect(within(prodCard).getByText('412')).toBeInTheDocument();
  });

  it('memperbarui kartu porsi Takoyaki, Okonomiyaki, Tren Mingguan, dan Rekomendasi Stok pada Halaman Analisis serentak saat filter diubah lalu di-Reset', async () => {
    const user = userEvent.setup();
    const onFilterChange = vi.fn();

    render(
      <MemoryRouter>
        <AnalyticsPage onFilterChange={onFilterChange} />
      </MemoryRouter>
    );

    const grid = screen.getByTestId('analytics-bento-grid');
    expect(grid).toHaveAttribute('data-active-period', 'ALL-2026');

    const kecilCard = screen.getByRole('article', { name: 'Kartu Kecil' });
    const sedangCard = screen.getByRole('article', { name: 'Kartu Sedang' });
    const besarCard = screen.getByRole('article', { name: 'Kartu Besar' });
    const okoCard = screen.getByRole('article', { name: 'Kartu Okonomiyaki' });

    expect(within(kecilCard).getByText('52')).toBeInTheDocument();
    expect(within(sedangCard).getByText('81')).toBeInTheDocument();
    expect(within(besarCard).getByText('35')).toBeInTheDocument();
    expect(within(okoCard).getByText('46')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Filter Bulan'), '11');
    expect(onFilterChange).toHaveBeenLastCalledWith({ month: '11', year: '2026' });
    expect(grid).toHaveAttribute('data-active-period', '11-2026');

    expect(within(kecilCard).queryByText('52')).not.toBeInTheDocument();
    expect(within(sedangCard).queryByText('81')).not.toBeInTheDocument();
    expect(within(besarCard).queryByText('35')).not.toBeInTheDocument();
    expect(within(okoCard).queryByText('46')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(onFilterChange).toHaveBeenLastCalledWith({ month: 'ALL', year: '2026' });
    expect(grid).toHaveAttribute('data-active-period', 'ALL-2026');

    expect(within(kecilCard).getByText('52')).toBeInTheDocument();
    expect(within(sedangCard).getByText('81')).toBeInTheDocument();
    expect(within(besarCard).getByText('35')).toBeInTheDocument();
    expect(within(okoCard).getByText('46')).toBeInTheDocument();
  });
});
