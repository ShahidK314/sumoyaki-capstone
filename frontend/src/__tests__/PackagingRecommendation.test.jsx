import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import DashboardPage from '../pages/DashboardPage';
import AnalyticsPage from '../pages/AnalyticsPage';
import PackagingRecommendationCard from '../components/dashboard/PackagingRecommendationCard';
import {
  PACKAGING_BUFFER_RATE,
  PACKAGING_METHODOLOGY_NOTE,
  calculatePackagingStock,
  formatAvgBoxPerWeek,
} from '../utils/packagingRecommendation';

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

const HISTORICAL_11_WEEKS_DATA = {
  meta: {
    filters: { month: 'ALL', year: '2026' },
    empty: false,
    excluded_status: ['DIBATALKAN'],
  },
  summary: {
    total_orders: 904,
    by_status: { DIPROSES: 0, SELESAI: 904, DIBATALKAN: 44 },
    by_payment_status: {
      total_operational_orders: 948,
      LUNAS: 904,
      BELUM_DIBAYAR: 44,
    },
  },
  products: [
    { product_type: 'TAKOYAKI', label: 'Takoyaki', order_count: 728, box_quantity: 1158, qty_pcs: 10675 },
    { product_type: 'OKONOMIYAKI', label: 'Okonomiyaki', order_count: 192, box_quantity: 221, qty_pcs: 221 },
  ],
  toppings: [
    { topping_option: 'OCTOPUS', label: 'Octopus', order_count: 173, box_count: 255, share_pct: 18 },
    { topping_option: 'KEJU', label: 'Keju', order_count: 297, box_count: 447, share_pct: 31 },
    { topping_option: 'CAMPUR', label: 'Campur', order_count: 479, box_count: 677, share_pct: 50 },
  ],
  takoyaki_sizes: [
    {
      key: 'KECIL',
      title: 'Kecil',
      pieces_per_box: 5,
      order_count: 166,
      box_quantity: 262,
      qty_pcs: 1310,
      share_pct: 23,
      toppings: { OCTOPUS: 36, KEJU: 52, CAMPUR: 81 },
    },
    {
      key: 'SEDANG',
      title: 'Sedang',
      pieces_per_box: 10,
      order_count: 514,
      box_quantity: 815,
      qty_pcs: 8150,
      share_pct: 71,
      toppings: { OCTOPUS: 99, KEJU: 182, CAMPUR: 244 },
    },
    {
      key: 'BESAR',
      title: 'Besar',
      pieces_per_box: 15,
      order_count: 57,
      box_quantity: 81,
      qty_pcs: 1215,
      share_pct: 8,
      toppings: { OCTOPUS: 11, KEJU: 6, CAMPUR: 41 },
    },
  ],
  okonomiyaki: {
    title: 'Okonomiyaki',
    pieces_per_box: 1,
    order_count: 192,
    box_quantity: 221,
    qty_pcs: 221,
    product_share_pct: 21,
    toppings: { OCTOPUS: 27, KEJU: 57, CAMPUR: 113 },
  },
  weekly_trends: Array.from({ length: 11 }, (_, idx) => ({
    week_label: `Mgg ${idx + 1}`,
    date_range: `Minggu ${idx + 1}`,
    order_count: 82,
  })),
};

describe('Helper Rekomendasi Stok Kardus & Kemasan (+15% cadangan)', () => {
  it('menghitung rata-rata mingguan dan pembulatan ke atas +15% secara akurat pada data historis 11 minggu', () => {
    expect(PACKAGING_BUFFER_RATE).toBe(0.15);

    const result = calculatePackagingStock({
      takoyakiSizes: HISTORICAL_11_WEEKS_DATA.takoyaki_sizes,
      okonomiyaki: HISTORICAL_11_WEEKS_DATA.okonomiyaki,
      weeklyTrends: HISTORICAL_11_WEEKS_DATA.weekly_trends,
    });

    expect(result.hasActiveData).toBe(true);
    expect(result.activeWeeks).toBe(11);
    expect(result.totalBoxes).toBe(1379);
    expect(result.totalRecommendedPerWeek).toBe(147);

    const byKey = Object.fromEntries(result.items.map((i) => [i.key, i]));

    // Kecil: 262 / 11 = 23.818... -> * 1.15 = 27.3909... -> ceil = 28
    expect(byKey.TAKOYAKI_5.totalBox).toBe(262);
    expect(formatAvgBoxPerWeek(byKey.TAKOYAKI_5.avgBoxPerWeek)).toBe('23,8');
    expect(byKey.TAKOYAKI_5.recommendedPerWeek).toBe(28);

    // Sedang: 815 / 11 = 74.0909... -> * 1.15 = 85.2045... -> ceil = 86
    expect(byKey.TAKOYAKI_10.totalBox).toBe(815);
    expect(formatAvgBoxPerWeek(byKey.TAKOYAKI_10.avgBoxPerWeek)).toBe('74,1');
    expect(byKey.TAKOYAKI_10.recommendedPerWeek).toBe(86);

    // Besar: 81 / 11 = 7.3636... -> * 1.15 = 8.4681... -> ceil = 9
    expect(byKey.TAKOYAKI_15.totalBox).toBe(81);
    expect(formatAvgBoxPerWeek(byKey.TAKOYAKI_15.avgBoxPerWeek)).toBe('7,4');
    expect(byKey.TAKOYAKI_15.recommendedPerWeek).toBe(9);

    // Okonomiyaki: 221 / 11 = 20.0909... -> * 1.15 = 23.1045... -> ceil = 24
    expect(byKey.OKONOMIYAKI_1.totalBox).toBe(221);
    expect(formatAvgBoxPerWeek(byKey.OKONOMIYAKI_1.avgBoxPerWeek)).toBe('20,1');
    expect(byKey.OKONOMIYAKI_1.recommendedPerWeek).toBe(24);
  });

  it('menjaga activeWeeks minimal 1 saat ada box aktif meski weeklyTrends kosong dan bebas floating-point drift', () => {
    const result = calculatePackagingStock({
      takoyakiSizes: [
        { label: 'Kecil', pieces_per_box: 5, order_count: 10, box_quantity: 20, qty_pcs: 100 },
        { label: 'Sedang', pieces_per_box: 10, order_count: 1, box_quantity: 1, qty_pcs: 10 },
        { label: 'Besar', pieces_per_box: 15, order_count: 0, box_quantity: 0, qty_pcs: 0 },
      ],
      okonomiyaki: { label: 'Okonomiyaki', pieces_per_box: 1, order_count: 5, box_quantity: 5, qty_pcs: 5 },
      weeklyTrends: [],
    });

    expect(result.hasActiveData).toBe(true);
    expect(result.activeWeeks).toBe(1);

    const byKey = Object.fromEntries(result.items.map((i) => [i.key, i]));
    // 20 * 1.15 = 23 exact (tanpa loncat ke 24)
    expect(byKey.TAKOYAKI_5.recommendedPerWeek).toBe(23);
    // 1 * 1.15 = 1.15 -> ceil = 2
    expect(byKey.TAKOYAKI_10.recommendedPerWeek).toBe(2);
    // 0 box -> 0 kardus
    expect(byKey.TAKOYAKI_15.recommendedPerWeek).toBe(0);
    // 5 * 1.15 = 5.75 -> ceil = 6
    expect(byKey.OKONOMIYAKI_1.recommendedPerWeek).toBe(6);
  });

  it('tidak memasukkan minggu dengan 0 pesanan aktif ke dalam pembagi activeWeeks', () => {
    const result = calculatePackagingStock({
      takoyakiSizes: [
        { label: 'Kecil', pieces_per_box: 5, order_count: 10, box_quantity: 20, qty_pcs: 100 },
      ],
      okonomiyaki: { label: 'Okonomiyaki', pieces_per_box: 1, order_count: 0, box_quantity: 0, qty_pcs: 0 },
      weeklyTrends: [
        { week_label: 'Mgg 1', order_count: 0 },
        { week_label: 'Mgg 2', order_count: 6 },
        { week_label: 'Mgg 3', order_count: 4 },
        { week_label: 'Mgg 4', order_count: 0 },
      ],
    });

    expect(result.activeWeeks).toBe(2);
    const kecil = result.items.find((i) => i.key === 'TAKOYAKI_5');
    // 20 / 2 = 10 -> * 1.15 = 11.5 -> ceil = 12
    expect(kecil.avgBoxPerWeek).toBe(10);
    expect(kecil.recommendedPerWeek).toBe(12);
  });

  it('menangani periode kosong atau seluruh pesanan DIBATALKAN tanpa NaN maupun Infinity', () => {
    const result = calculatePackagingStock({
      takoyakiSizes: [],
      okonomiyaki: { order_count: 0, box_quantity: 0, qty_pcs: 0 },
      weeklyTrends: [],
    });

    expect(result.hasActiveData).toBe(false);
    expect(result.activeWeeks).toBe(0);
    expect(result.totalBoxes).toBe(0);
    expect(result.totalAvgBoxPerWeek).toBe(0);
    expect(result.totalRecommendedPerWeek).toBe(0);

    for (const item of result.items) {
      expect(Number.isFinite(item.avgBoxPerWeek)).toBe(true);
      expect(Number.isFinite(item.recommendedPerWeek)).toBe(true);
      expect(item.avgBoxPerWeek).toBe(0);
      expect(item.recommendedPerWeek).toBe(0);
    }
  });
});

describe('Rendering 4 Varian Kemasan di Dashboard & Analisis', () => {
  it('merender 4 varian box & kemasan + tautan ke /admin/analytics di /admin/dashboard', () => {
    render(
      <MemoryRouter>
        <DashboardPage initialData={HISTORICAL_11_WEEKS_DATA} useApi={false} />
      </MemoryRouter>
    );

    const boxSection = screen.getByRole('region', {
      name: 'Ringkasan Jumlah Box dan Kemasan per Ukuran',
    });
    expect(boxSection).toBeInTheDocument();
    expect(within(boxSection).getByText(/11 minggu aktif/i)).toBeInTheDocument();

    expect(within(boxSection).getByRole('link', { name: /Detail stok kemasan/i })).toHaveAttribute(
      'href',
      '/admin/analytics#rekomendasi-stok-kemasan'
    );

    const kecil = within(boxSection).getByTestId('dashboard-packaging-TAKOYAKI_5');
    expect(within(kecil).getByText('Takoyaki Kecil')).toBeInTheDocument();
    expect(within(kecil).getByText('5 pcs')).toBeInTheDocument();
    expect(within(kecil).getByText('262')).toBeInTheDocument();
    expect(within(kecil).getByText('19% total box')).toBeInTheDocument();
    expect(within(kecil).getByText('28 kardus')).toBeInTheDocument();

    const sedang = within(boxSection).getByTestId('dashboard-packaging-TAKOYAKI_10');
    expect(within(sedang).getByText('Takoyaki Sedang')).toBeInTheDocument();
    expect(within(sedang).getByText('10 pcs')).toBeInTheDocument();
    expect(within(sedang).getByText('815')).toBeInTheDocument();
    expect(within(sedang).getByText('86 kardus')).toBeInTheDocument();

    const besar = within(boxSection).getByTestId('dashboard-packaging-TAKOYAKI_15');
    expect(within(besar).getByText('Takoyaki Besar')).toBeInTheDocument();
    expect(within(besar).getByText('15 pcs')).toBeInTheDocument();
    expect(within(besar).getByText('81')).toBeInTheDocument();
    expect(within(besar).getByText('9 kardus')).toBeInTheDocument();

    const oko = within(boxSection).getByTestId('dashboard-packaging-OKONOMIYAKI_1');
    expect(within(oko).getByText('Okonomiyaki')).toBeInTheDocument();
    expect(within(oko).getByText('1 pcs')).toBeInTheDocument();
    expect(within(oko).getByText('221')).toBeInTheDocument();
    expect(within(oko).getByText('24 kardus')).toBeInTheDocument();
  });

  it('merender Kartu Rekomendasi Stok Kardus & Kemasan beserta catatan transparan di /admin/analytics', () => {
    render(
      <MemoryRouter>
        <AnalyticsPage initialData={HISTORICAL_11_WEEKS_DATA} useApi={false} />
      </MemoryRouter>
    );

    const card = screen.getByRole('article', {
      name: 'Kartu Rekomendasi Stok Kardus dan Kemasan',
    });
    expect(card).toBeInTheDocument();
    expect(within(card).getByText('Rekomendasi Stok Kardus & Kemasan')).toBeInTheDocument();
    expect(within(card).getByText(/11 minggu aktif · 1\.379 box/i)).toBeInTheDocument();
    expect(within(card).getByText(/Total saran: 147 kardus\/mgg/i)).toBeInTheDocument();
    expect(within(card).getByText(PACKAGING_METHODOLOGY_NOTE)).toBeInTheDocument();

    expect(within(card).getByTestId('packaging-card-TAKOYAKI_5')).toHaveTextContent('28kardus');
    expect(within(card).getByTestId('packaging-card-TAKOYAKI_10')).toHaveTextContent('86kardus');
    expect(within(card).getByTestId('packaging-card-TAKOYAKI_15')).toHaveTextContent('9kardus');
    expect(within(card).getByTestId('packaging-card-OKONOMIYAKI_1')).toHaveTextContent('24kardus');

    // Tetap bebas nominal harga maupun topping di luar cakupan
    expect(card.textContent).not.toMatch(/Rp\s?\d|price_per_box|total_price|Polos|Sosis/i);
  });

  it('mengecualikan pesanan DIBATALKAN di ringkasan kemasan namun tetap menghitungnya pada Status Pembayaran', () => {
    const cancelledOnlyData = {
      meta: { filters: { month: '12', year: '2026' }, empty: false, excluded_status: ['DIBATALKAN'] },
      summary: {
        total_orders: 0,
        by_status: { DIPROSES: 0, SELESAI: 0, DIBATALKAN: 3 },
        by_payment_status: { total_operational_orders: 3, LUNAS: 1, BELUM_DIBAYAR: 2 },
      },
      products: [
        { product_type: 'TAKOYAKI', label: 'Takoyaki', order_count: 0, box_quantity: 0, qty_pcs: 0 },
        { product_type: 'OKONOMIYAKI', label: 'Okonomiyaki', order_count: 0, box_quantity: 0, qty_pcs: 0 },
      ],
      toppings: [],
      takoyaki_sizes: [
        { key: 'KECIL', title: 'Kecil', pieces_per_box: 5, order_count: 0, box_quantity: 0, qty_pcs: 0, share_pct: 0, toppings: {} },
        { key: 'SEDANG', title: 'Sedang', pieces_per_box: 10, order_count: 0, box_quantity: 0, qty_pcs: 0, share_pct: 0, toppings: {} },
        { key: 'BESAR', title: 'Besar', pieces_per_box: 15, order_count: 0, box_quantity: 0, qty_pcs: 0, share_pct: 0, toppings: {} },
      ],
      okonomiyaki: { title: 'Okonomiyaki', pieces_per_box: 1, order_count: 0, box_quantity: 0, qty_pcs: 0, product_share_pct: 0, toppings: {} },
      weekly_trends: [],
    };

    render(
      <MemoryRouter>
        <DashboardPage initialData={cancelledOnlyData} useApi={false} />
      </MemoryRouter>
    );

    const paymentCard = screen.getByRole('article', { name: 'Kartu Status Pembayaran' });
    expect(within(paymentCard).getByText(/termasuk 3 Dibatalkan/i)).toBeInTheDocument();

    const boxSection = screen.getByRole('region', {
      name: 'Ringkasan Jumlah Box dan Kemasan per Ukuran',
    });
    expect(
      within(boxSection).getByText('Belum ada box pesanan aktif pada periode ini')
    ).toBeInTheDocument();
  });

  it('menampilkan empty state bersih saat periode filter kosong (meta.empty = true) di Dashboard & Analisis', () => {
    const emptyData = {
      meta: { filters: { month: '1', year: '2025' }, empty: true, excluded_status: ['DIBATALKAN'] },
      summary: {
        total_orders: 0,
        by_status: { DIPROSES: 0, SELESAI: 0, DIBATALKAN: 0 },
        by_payment_status: { total_operational_orders: 0, LUNAS: 0, BELUM_DIBAYAR: 0 },
      },
      products: [],
      toppings: [],
      takoyaki_sizes: [],
      okonomiyaki: {},
      weekly_trends: [],
    };

    const { unmount } = render(
      <MemoryRouter>
        <DashboardPage initialData={emptyData} useApi={false} />
      </MemoryRouter>
    );
    expect(screen.getByRole('status', { name: 'Dashboard kosong' })).toBeInTheDocument();
    unmount();

    render(
      <MemoryRouter>
        <AnalyticsPage initialData={emptyData} useApi={false} />
      </MemoryRouter>
    );
    expect(screen.getByRole('status', { name: 'Dashboard kosong' })).toBeInTheDocument();
  });

  it('menampilkan empty state internal pada PackagingRecommendationCard jika dipanggil dengan data kosong', () => {
    render(<PackagingRecommendationCard takoyakiSizes={[]} okonomiyaki={{}} weeklyTrends={[]} />);
    expect(
      screen.getByText('Belum ada data box pesanan aktif pada periode ini')
    ).toBeInTheDocument();
    expect(screen.getByText(PACKAGING_METHODOLOGY_NOTE)).toBeInTheDocument();
  });
});
