import React from 'react';
import { TOPPING_OPTIONS } from '../../constants/orderDomain';
import { CardHeader, MetricProgressBar, formatInt } from './ProductPortionCard';
import { Icon } from '../icons/SumoyakiIcons';

const PRIORITY_META = [
  {
    rankLabel: 'Prioritas 1 (Utama)',
    bg: '#FFE9D9',
    text: '#8F241A',
    note: 'Siapkan stok bahan baku tertinggi agar tidak kehabisan saat jam sibuk.',
  },
  {
    rankLabel: 'Prioritas 2 (Menengah)',
    bg: '#FFF1CC',
    text: '#7A4E00',
    note: 'Jaga ketersediaan stabil untuk pesanan harian dan kombinasi topping.',
  },
  {
    rankLabel: 'Prioritas 3 (Pendukung)',
    bg: '#E8EEF7',
    text: '#1E3A8A',
    note: 'Sesuaikan stok secara terukur mengikuti tren pekan berjalan.',
  },
];

export default function ToppingRecommendationCard({
  toppings = [],
  totalOrders = 0,
  className = '',
}) {
  const safeToppings = Array.isArray(toppings) ? toppings : [];
  const computedTotal = safeToppings.reduce((sum, item) => sum + (Number(item.order_count) || 0), 0);
  const denominator = computedTotal > 0 ? computedTotal : Number(totalOrders) || 0;

  const normalized = ['CAMPUR', 'KEJU', 'OCTOPUS']
    .map((key) => {
      const token = TOPPING_OPTIONS[key];
      const found = safeToppings.find((t) => t.topping_option === key);
      const orderCount = Number(found?.order_count) || 0;
      const boxCount = Number(found?.box_count) || 0;
      const sharePct =
        found?.share_pct !== undefined && found?.share_pct !== null && Number(found.share_pct) > 0
          ? Math.round(Number(found.share_pct))
          : denominator > 0
            ? Math.round((orderCount / denominator) * 100)
            : 0;
      return {
        key,
        label: token.label,
        orderCount,
        boxCount,
        sharePct,
        dotColor: token.dotColor,
        bgColor: token.bgColor,
        textColor: token.textColor,
      };
    })
    .sort((a, b) => b.orderCount - a.orderCount);

  const primaryTopping = normalized[0];
  const secondaryTopping = normalized[1];
  const tertiaryTopping = normalized[2];

  const hasCampurTop = primaryTopping?.key === 'CAMPUR';

  return (
    <article
      aria-label="Kartu Proporsi Topping dan Rekomendasi Stok"
      className={`rounded-2xl bg-white border border-[#EADCCB] shadow-2xs p-5 sm:p-6 space-y-5 flex flex-col justify-between ${className}`}
    >
      <div className="space-y-5">
        <CardHeader
          title="Proporsi Topping & Rekomendasi Stok"
          subtitle="Distribusi permintaan topping (Campur, Keju, Octopus) untuk prioritas persiapan bahan"
          icon="spark"
        />

        <div className="space-y-3.5">
          {normalized.map((item, idx) => {
            const priority = PRIORITY_META[idx] || PRIORITY_META[2];
            return (
              <div
                key={item.key}
                className="rounded-xl border border-[#EADCCB] bg-[#FBF4EA]/55 p-3.5 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span
                    className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                    style={{ backgroundColor: priority.bg, color: priority.text }}
                  >
                    {priority.rankLabel}
                  </span>
                  <span className="text-[12px] text-[#6F5A4A] tabular-nums">
                    {formatInt(item.orderCount)} pesanan
                    {item.boxCount > 0 ? ` · ${formatInt(item.boxCount)} box` : ''}
                  </span>
                </div>
                <MetricProgressBar
                  label={item.label}
                  value={item.orderCount}
                  max={denominator}
                  color={item.dotColor}
                  badgeBg={item.bgColor}
                  badgeText={item.textColor}
                  totalForPct={denominator}
                />
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-xl border border-[#EADCCB] bg-[#FFF6EC] p-4 space-y-2">
        <div className="flex items-center gap-2 text-[#8F241A]">
          <Icon name="info" size={16} className="shrink-0" />
          <h3 className="text-[13px] font-bold">Rekomendasi Prioritas Stok Bahan Baku</h3>
        </div>
        <p className="text-[13px] text-[#2B1A10] leading-relaxed">
          {primaryTopping && primaryTopping.orderCount > 0 ? (
            <>
              Permintaan tertinggi berada pada topping{' '}
              <strong>
                {primaryTopping.label} ({primaryTopping.sharePct}%)
              </strong>
              , diikuti{' '}
              <strong>
                {secondaryTopping?.label} ({secondaryTopping?.sharePct}%)
              </strong>{' '}
              dan{' '}
              <strong>
                {tertiaryTopping?.label} ({tertiaryTopping?.sharePct}%)
              </strong>
              .{' '}
              {hasCampurTop
                ? 'Karena Campur menggabungkan potongan gurita dan keju dalam satu porsi, prioritaskan buffer stok gurita & keju secara berimbang sebelum jam produksi.'
                : `Prioritaskan kesiapan bahan baku ${primaryTopping.label} terlebih dahulu, sambil menjaga cadangan ${secondaryTopping?.label} dan ${tertiaryTopping?.label} sesuai proporsi permintaan aktif.`}
            </>
          ) : (
            'Belum ada data permintaan topping aktif pada periode ini untuk menyusun rekomendasi prioritas stok.'
          )}
        </p>
      </div>
    </article>
  );
}
