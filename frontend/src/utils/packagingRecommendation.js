export const PACKAGING_BUFFER_RATE = 0.15;

export const PACKAGING_VARIANTS = [
  {
    key: 'TAKOYAKI_5',
    productType: 'TAKOYAKI',
    label: 'Takoyaki Kecil',
    shortLabel: 'Kecil',
    piecesPerBox: 5,
    accentColor: '#1E3A8A',
    badgeBg: '#E8EEF7',
    badgeText: '#1E3A8A',
  },
  {
    key: 'TAKOYAKI_10',
    productType: 'TAKOYAKI',
    label: 'Takoyaki Sedang',
    shortLabel: 'Sedang',
    piecesPerBox: 10,
    accentColor: '#AE3024',
    badgeBg: '#FFE9D9',
    badgeText: '#8F241A',
  },
  {
    key: 'TAKOYAKI_15',
    productType: 'TAKOYAKI',
    label: 'Takoyaki Besar',
    shortLabel: 'Besar',
    piecesPerBox: 15,
    accentColor: '#D98A2B',
    badgeBg: '#FFF1CC',
    badgeText: '#7A4E00',
  },
  {
    key: 'OKONOMIYAKI_1',
    productType: 'OKONOMIYAKI',
    label: 'Okonomiyaki',
    shortLabel: 'Okonomiyaki',
    piecesPerBox: 1,
    accentColor: '#8F241A',
    badgeBg: '#FBF4EA',
    badgeText: '#2B1A10',
  },
];

export const PACKAGING_METHODOLOGY_NOTE =
  'Estimasi stok mingguan (+15% cadangan) dihitung dari rata-rata pesanan aktif pada periode terfilter — bukan prediksi time-series; sesuaikan bila ada PO besar.';

function toNonNegativeNumber(value) {
  const num = Number(value);
  return Number.isFinite(num) && num > 0 ? num : 0;
}

export function formatAvgBoxPerWeek(value) {
  const safe = toNonNegativeNumber(value);
  const rounded = Math.round(safe * 10) / 10;
  const isWhole = Math.abs(rounded - Math.round(rounded)) < 1e-9;
  return rounded.toLocaleString('id-ID', {
    minimumFractionDigits: isWhole ? 0 : 1,
    maximumFractionDigits: 1,
  });
}

/**
 * Pure helper to calculate active box totals, weekly averages, and +15% buffer
 * packaging stock recommendations for the 4 Sumoyaki box variants:
 * Takoyaki Kecil (5 pcs), Sedang (10 pcs), Besar (15 pcs), and Okonomiyaki (1 pcs).
 * Assumes upstream data already excludes DIBATALKAN orders.
 */
export function calculatePackagingStock({
  takoyakiSizes = [],
  okonomiyaki = {},
  weeklyTrends = [],
  bufferRate = PACKAGING_BUFFER_RATE,
} = {}) {
  const safeSizes = Array.isArray(takoyakiSizes) ? takoyakiSizes : [];
  const safeOko = okonomiyaki && typeof okonomiyaki === 'object' ? okonomiyaki : {};
  const safeTrends = Array.isArray(weeklyTrends) ? weeklyTrends : [];
  const safeBufferRate =
    Number.isFinite(Number(bufferRate)) && Number(bufferRate) >= 0
      ? Number(bufferRate)
      : PACKAGING_BUFFER_RATE;

  const rawItems = PACKAGING_VARIANTS.map((variant) => {
    const source =
      variant.productType === 'TAKOYAKI'
        ? safeSizes.find((s) => Number(s?.pieces_per_box) === variant.piecesPerBox) || {}
        : safeOko;

    const totalBox = toNonNegativeNumber(source.box_quantity);
    const orderCount = toNonNegativeNumber(source.order_count);
    const qtyPcs = toNonNegativeNumber(source.qty_pcs) || totalBox * variant.piecesPerBox;

    return {
      ...variant,
      totalBox,
      orderCount,
      qtyPcs,
    };
  });

  const totalBoxes = rawItems.reduce((sum, item) => sum + item.totalBox, 0);
  const totalPcs = rawItems.reduce((sum, item) => sum + item.qtyPcs, 0);
  const hasActiveData = totalBoxes > 0;

  const observedWeeks = safeTrends.filter((point) => toNonNegativeNumber(point?.order_count) > 0).length;
  const activeWeeks = hasActiveData ? Math.max(1, observedWeeks) : 0;

  const items = rawItems.map((item) => {
    const boxSharePct = totalBoxes > 0 ? Math.round((item.totalBox / totalBoxes) * 100) : 0;
    const avgBoxPerWeek = hasActiveData && activeWeeks > 0 ? item.totalBox / activeWeeks : 0;
    const buffered = avgBoxPerWeek * (1 + safeBufferRate);
    // Normalize IEEE-754 precision artifacts (e.g. 20 * 1.15 = 22.999999999999996) before ceil
    const recommendedPerWeek =
      item.totalBox > 0 && hasActiveData ? Math.ceil(Number(buffered.toFixed(9))) : 0;

    return {
      ...item,
      boxSharePct,
      activeWeeks,
      avgBoxPerWeek,
      recommendedPerWeek,
    };
  });

  const totalAvgBoxPerWeek = hasActiveData && activeWeeks > 0 ? totalBoxes / activeWeeks : 0;
  const totalRecommendedPerWeek = items.reduce((sum, item) => sum + item.recommendedPerWeek, 0);

  return {
    bufferRate: safeBufferRate,
    bufferPct: Math.round(safeBufferRate * 100),
    hasActiveData,
    activeWeeks,
    totalBoxes,
    totalPcs,
    totalAvgBoxPerWeek,
    totalRecommendedPerWeek,
    items,
  };
}
