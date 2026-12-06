import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DashboardFilterBar from '../components/dashboard/DashboardFilterBar';

describe('Panel Filter Dashboard (Task 7)', () => {
  it('hanya menampilkan filter Bulan (default Semua), Tahun, Reset, dan catatan pengecualian Dibatalkan tanpa dropdown Produk/Topping', () => {
    render(
      <DashboardFilterBar
        month="ALL"
        year="2026"
        onMonthChange={vi.fn()}
        onYearChange={vi.fn()}
        onReset={vi.fn()}
      />
    );

    const filterRegion = screen.getByRole('region', { name: 'Filter Dashboard' });
    const comboboxes = within(filterRegion).getAllByRole('combobox');
    expect(comboboxes).toHaveLength(2);

    const monthSelect = within(filterRegion).getByLabelText('Filter Bulan');
    const yearSelect = within(filterRegion).getByLabelText('Filter Tahun');
    expect(monthSelect).toHaveValue('ALL');
    expect(yearSelect).toHaveValue('2026');
    expect(within(monthSelect).getByRole('option', { name: 'Semua' })).toBeInTheDocument();
    expect(within(monthSelect).getByRole('option', { name: 'Desember' })).toBeInTheDocument();

    expect(within(filterRegion).queryByLabelText(/Produk/i)).not.toBeInTheDocument();
    expect(within(filterRegion).queryByLabelText(/Topping/i)).not.toBeInTheDocument();
    expect(within(filterRegion).getByRole('button', { name: 'Reset' })).toBeInTheDocument();
    expect(
      within(filterRegion).getByText('Pesanan Dibatalkan tidak dihitung dalam metrik permintaan.')
    ).toBeInTheDocument();
  });

  it('memanggil callback onMonthChange, onYearChange, dan onReset saat kontrol diubah atau diklik', async () => {
    const user = userEvent.setup();
    const onMonthChange = vi.fn();
    const onYearChange = vi.fn();
    const onReset = vi.fn();

    render(
      <DashboardFilterBar
        month="ALL"
        year="2026"
        onMonthChange={onMonthChange}
        onYearChange={onYearChange}
        onReset={onReset}
      />
    );

    await user.selectOptions(screen.getByLabelText('Filter Bulan'), '10');
    expect(onMonthChange).toHaveBeenCalledWith('10');

    await user.selectOptions(screen.getByLabelText('Filter Tahun'), '2025');
    expect(onYearChange).toHaveBeenCalledWith('2025');

    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });
});
