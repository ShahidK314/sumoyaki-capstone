import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import WeeklyTrendCard, { WeeklyTrendTooltip } from '../components/dashboard/WeeklyTrendCard';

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

describe('Grafik Tren Permintaan Mingguan (Task 5)', () => {
  it('merender grafik Recharts AreaChart mingguan dengan kelas rentang 2 kolom saat diberikan', () => {
    render(
      <WeeklyTrendCard
        className="xl:col-span-2"
        data={[
          { week_label: 'Mgg 1', date_range: '2–8 Nov 2026', order_count: 13 },
          { week_label: 'Mgg 2', date_range: '9–15 Nov 2026', order_count: 16 },
        ]}
      />
    );

    const card = screen.getByRole('article', { name: 'Grafik Tren Permintaan Mingguan' });
    expect(card).toHaveClass('xl:col-span-2');
    expect(within(card).getByText('Tren Permintaan Mingguan')).toBeInTheDocument();
    expect(within(card).getByText('Jumlah pesanan aktif per minggu')).toBeInTheDocument();
    expect(within(card).getByTestId('recharts-responsive-container')).toBeInTheDocument();
    expect(card.textContent).not.toMatch(/Rp\s?\d|price/i);
  });

  it('merender tooltip gelap #2B1A10 dengan rentang tanggal minggu dan jumlah pesanan', () => {
    render(
      <WeeklyTrendTooltip
        active
        payload={[{ payload: { week_label: 'Mgg 8', date_range: '30 Nov–6 Des 2026', order_count: 14 } }]}
      />
    );

    expect(screen.getByText('30 Nov–6 Des 2026')).toBeInTheDocument();
    expect(screen.getByText('14 pesanan')).toBeInTheDocument();
  });

  it('menampilkan empty state yang jelas ketika data tren mingguan kosong', () => {
    render(<WeeklyTrendCard data={[]} />);

    const empty = screen.getByRole('status');
    expect(empty).toHaveTextContent('Belum ada tren permintaan mingguan pada periode ini');
  });
});
