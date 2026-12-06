// Mock data for Admin Dashboard aligned with design/dashboard.mjs and docs/features/06-dashboard-analisis.md.
// Out of scope MVP: NO price_per_box, NO total_price, NO Polos/Sosis, NO component breakdown of Campur.

export const DASHBOARD_MONTH_OPTIONS = [
  { value: 'ALL', label: 'Semua' },
  { value: '1', label: 'Januari' },
  { value: '2', label: 'Februari' },
  { value: '3', label: 'Maret' },
  { value: '4', label: 'April' },
  { value: '5', label: 'Mei' },
  { value: '6', label: 'Juni' },
  { value: '7', label: 'Juli' },
  { value: '8', label: 'Agustus' },
  { value: '9', label: 'September' },
  { value: '10', label: 'Oktober' },
  { value: '11', label: 'November' },
  { value: '12', label: 'Desember' },
];

export const DASHBOARD_YEAR_OPTIONS = [
  { value: '2026', label: '2026' },
  { value: '2025', label: '2025' },
];

export const MOCK_DASHBOARD_DATA = {
  meta: {
    filters: { month: 'ALL', year: '2026' },
    empty: false,
    excluded_status: ['DIBATALKAN'],
  },
  summary: {
    total_orders: 214, // DIPROSES + SELESAI
    by_status: {
      DIPROSES: 28,
      SELESAI: 186,
      DIBATALKAN: 4,
    },
    by_payment_status: {
      total_operational_orders: 218, // 214 aktif + 4 DIBATALKAN
      LUNAS: 181,
      BELUM_DIBAYAR: 37,
    },
  },
  products: [
    { product_type: 'TAKOYAKI', label: 'Takoyaki', order_count: 168 },
    { product_type: 'OKONOMIYAKI', label: 'Okonomiyaki', order_count: 46 },
  ],
  toppings: [
    { topping_option: 'OCTOPUS', label: 'Octopus', order_count: 92, box_count: 158 },
    { topping_option: 'KEJU', label: 'Keju', order_count: 71, box_count: 132 },
    { topping_option: 'CAMPUR', label: 'Campur', order_count: 51, box_count: 122 },
  ],
  takoyaki_sizes: [
    {
      key: 'KECIL',
      title: 'Kecil',
      pieces_per_box: 5,
      order_count: 52,
      box_quantity: 118,
      qty_pcs: 590,
      share_pct: 31,
      toppings: { OCTOPUS: 21, KEJU: 18, CAMPUR: 13 },
    },
    {
      key: 'SEDANG',
      title: 'Sedang',
      pieces_per_box: 10,
      order_count: 81,
      box_quantity: 164,
      qty_pcs: 1640,
      share_pct: 48,
      toppings: { OCTOPUS: 34, KEJU: 27, CAMPUR: 20 },
    },
    {
      key: 'BESAR',
      title: 'Besar',
      pieces_per_box: 15,
      order_count: 35,
      box_quantity: 62,
      qty_pcs: 930,
      share_pct: 21,
      toppings: { OCTOPUS: 14, KEJU: 11, CAMPUR: 10 },
    },
  ],
  okonomiyaki: {
    title: 'Okonomiyaki',
    pieces_per_box: 1,
    order_count: 46,
    box_quantity: 68,
    qty_pcs: 68,
    product_share_pct: 21,
    toppings: { OCTOPUS: 23, KEJU: 15, CAMPUR: 8 },
  },
  weekly_trends: [
    { week_label: 'Mgg 1', date_range: '12–18 Okt 2026', order_count: 9 },
    { week_label: 'Mgg 2', date_range: '19–25 Okt 2026', order_count: 11 },
    { week_label: 'Mgg 3', date_range: '26 Okt–1 Nov 2026', order_count: 10 },
    { week_label: 'Mgg 4', date_range: '2–8 Nov 2026', order_count: 13 },
    { week_label: 'Mgg 5', date_range: '9–15 Nov 2026', order_count: 12 },
    { week_label: 'Mgg 6', date_range: '16–22 Nov 2026', order_count: 16 },
    { week_label: 'Mgg 7', date_range: '23–29 Nov 2026', order_count: 15 },
    { week_label: 'Mgg 8', date_range: '30 Nov–6 Des 2026', order_count: 14 },
  ],
};

export function getMockDashboardData({ month = 'ALL', year = '2026' } = {}) {
  const base = MOCK_DASHBOARD_DATA;
  if (month === 'ALL' && year === '2026') {
    return base;
  }

  // Deterministic scale for mock month/year preview without static duplication
  const monthNum = month === 'ALL' ? 12 : Number(month) || 1;
  const yearFactor = year === '2025' ? 0.65 : 1;
  const factor = month === 'ALL' ? yearFactor : (0.14 + (monthNum % 4) * 0.04) * yearFactor;
  const scale = (n) => Math.max(1, Math.round(n * factor));

  const takoyakiSizes = base.takoyaki_sizes.map((size) => {
    const boxQuantity = scale(size.box_quantity);
    const oct = scale(size.toppings.OCTOPUS);
    const keju = scale(size.toppings.KEJU);
    const campur = scale(size.toppings.CAMPUR);
    const orderCount = oct + keju + campur;
    return {
      ...size,
      order_count: orderCount,
      box_quantity: boxQuantity,
      qty_pcs: boxQuantity * size.pieces_per_box,
      toppings: { OCTOPUS: oct, KEJU: keju, CAMPUR: campur },
    };
  });

  const takoTotal = takoyakiSizes.reduce((acc, item) => acc + item.order_count, 0);
  const sizedWithShare = takoyakiSizes.map((item) => ({
    ...item,
    share_pct: takoTotal > 0 ? Math.round((item.order_count / takoTotal) * 100) : 0,
  }));

  const okoOct = scale(base.okonomiyaki.toppings.OCTOPUS);
  const okoKeju = scale(base.okonomiyaki.toppings.KEJU);
  const okoCampur = scale(base.okonomiyaki.toppings.CAMPUR);
  const okoOrders = okoOct + okoKeju + okoCampur;
  const okoBoxes = scale(base.okonomiyaki.box_quantity);

  const totalOrders = takoTotal + okoOrders;
  const cancelled = year === '2025' ? 2 : 1;
  const lunas = Math.round((totalOrders + cancelled) * 0.82);
  const belum = totalOrders + cancelled - lunas;

  const octTotal = sizedWithShare.reduce((s, x) => s + x.toppings.OCTOPUS, 0) + okoOct;
  const kejuTotal = sizedWithShare.reduce((s, x) => s + x.toppings.KEJU, 0) + okoKeju;
  const campurTotal = sizedWithShare.reduce((s, x) => s + x.toppings.CAMPUR, 0) + okoCampur;

  return {
    meta: {
      filters: { month, year },
      empty: false,
      excluded_status: ['DIBATALKAN'],
    },
    summary: {
      total_orders: totalOrders,
      by_status: {
        DIPROSES: Math.max(1, Math.round(totalOrders * 0.14)),
        SELESAI: Math.max(0, totalOrders - Math.max(1, Math.round(totalOrders * 0.14))),
        DIBATALKAN: cancelled,
      },
      by_payment_status: {
        total_operational_orders: totalOrders + cancelled,
        LUNAS: lunas,
        BELUM_DIBAYAR: belum,
      },
    },
    products: [
      { product_type: 'TAKOYAKI', label: 'Takoyaki', order_count: takoTotal },
      { product_type: 'OKONOMIYAKI', label: 'Okonomiyaki', order_count: okoOrders },
    ],
    toppings: [
      { topping_option: 'OCTOPUS', label: 'Octopus', order_count: octTotal, box_count: scale(158) },
      { topping_option: 'KEJU', label: 'Keju', order_count: kejuTotal, box_count: scale(132) },
      { topping_option: 'CAMPUR', label: 'Campur', order_count: campurTotal, box_count: scale(122) },
    ],
    takoyaki_sizes: sizedWithShare,
    okonomiyaki: {
      title: 'Okonomiyaki',
      pieces_per_box: 1,
      order_count: okoOrders,
      box_quantity: okoBoxes,
      qty_pcs: okoBoxes,
      product_share_pct: totalOrders > 0 ? Math.round((okoOrders / totalOrders) * 100) : 0,
      toppings: { OCTOPUS: okoOct, KEJU: okoKeju, CAMPUR: okoCampur },
    },
    weekly_trends: base.weekly_trends.slice(0, 4).map((w, idx) => ({
      ...w,
      week_label: `Mgg ${idx + 1}`,
      date_range: `${month === 'ALL' ? 'Periode' : DASHBOARD_MONTH_OPTIONS.find((m) => m.value === month)?.label || month} ${year} · Mgg ${idx + 1}`,
      order_count: scale(w.order_count),
    })),
  };
}
