import React from 'react';
import { Icon, ProductGlyph } from '../icons/SumoyakiIcons';
import { CardHeader, formatInt } from './ProductPortionCard';
import {
  PACKAGING_METHODOLOGY_NOTE,
  calculatePackagingStock,
  formatAvgBoxPerWeek,
} from '../../utils/packagingRecommendation';

export default function PackagingRecommendationCard({
  takoyakiSizes = [],
  okonomiyaki = {},
  weeklyTrends = [],
  className = '',
}) {
  const packaging = calculatePackagingStock({
    takoyakiSizes,
    okonomiyaki,
    weeklyTrends,
  });

  return (
    <article
      id="rekomendasi-stok-kemasan"
      aria-label="Kartu Rekomendasi Stok Kardus dan Kemasan"
      className={`rounded-2xl bg-white border border-[#EADCCB] shadow-2xs p-5 sm:p-6 space-y-5 ${className}`}
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <CardHeader
          title="Rekomendasi Stok Kardus & Kemasan"
          subtitle={`Estimasi kebutuhan kemasan per ukuran berdasarkan rata-rata box aktif mingguan (+${packaging.bufferPct}% cadangan)`}
          icon="box"
        />

        {packaging.hasActiveData && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full border border-[#EADCCB] bg-[#FBF4EA] px-3 py-1 text-[12px] font-semibold text-[#2B1A10] tabular-nums">
              {formatInt(packaging.activeWeeks)} minggu aktif · {formatInt(packaging.totalBoxes)} box
            </span>
            <span className="inline-flex items-center rounded-full border border-[#F3C6BE] bg-[#FFF6EC] px-3 py-1 text-[12px] font-bold text-[#8F241A] tabular-nums">
              Total saran: {formatInt(packaging.totalRecommendedPerWeek)} kardus/mgg
            </span>
          </div>
        )}
      </div>

      {!packaging.hasActiveData ? (
        <div
          role="status"
          className="rounded-xl border border-dashed border-[#EADCCB] bg-[#FBF4EA] p-6 text-center space-y-1"
        >
          <p className="text-[14px] font-semibold text-[#2B1A10]">
            Belum ada data box pesanan aktif pada periode ini
          </p>
          <p className="text-[12px] text-[#6F5A4A]">
            Rekomendasi stok kardus akan dihitung otomatis saat terdapat pesanan aktif (selain Dibatalkan).
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
          {packaging.items.map((item) => {
            const barWidth =
              item.totalBox > 0 ? Math.max(4, Math.min(100, item.boxSharePct)) : 0;

            return (
              <div
                key={item.key}
                data-testid={`packaging-card-${item.key}`}
                className="rounded-xl border border-[#EADCCB] bg-[#FBF4EA]/60 p-4 flex flex-col justify-between gap-3.5 min-w-0"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <ProductGlyph productType={item.productType} size={32} />
                      <div className="min-w-0">
                        <h3 className="font-heading text-[14px] font-semibold text-[#2B1A10] leading-snug truncate">
                          {item.label}
                        </h3>
                        <span
                          className="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-bold mt-0.5"
                          style={{
                            backgroundColor: item.badgeBg,
                            color: item.badgeText,
                          }}
                        >
                          {item.piecesPerBox} pcs / box
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#EADCCB] bg-white p-3 space-y-1">
                    <p className="text-[11px] font-bold uppercase tracking-[0.04em] text-[#6F5A4A]">
                      Saran stok / minggu (+{packaging.bufferPct}%)
                    </p>
                    <div className="flex items-baseline gap-1.5 flex-wrap">
                      <span className="font-heading text-[28px] font-semibold leading-none text-[#AE3024] tabular-nums">
                        {formatInt(item.recommendedPerWeek)}
                      </span>
                      <span className="text-[12px] font-semibold text-[#6F5A4A]">kardus</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-[#6F5A4A] tabular-nums">
                      <span>Porsi total box</span>
                      <span className="font-bold text-[#2B1A10]">{item.boxSharePct}%</span>
                    </div>
                    <div
                      role="progressbar"
                      aria-label={`Porsi box ${item.label}`}
                      aria-valuenow={item.boxSharePct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      className="h-1.5 w-full rounded-full bg-[#EFE8DF] overflow-hidden"
                    >
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${barWidth}%`, backgroundColor: item.accentColor }}
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2.5 border-t border-[#EADCCB] text-[12px]">
                  <div className="min-w-0">
                    <p className="text-[11px] text-[#6F5A4A]">Total aktif</p>
                    <p className="font-bold text-[#2B1A10] tabular-nums">
                      {formatInt(item.totalBox)} box
                    </p>
                    <p className="text-[11px] text-[#6F5A4A] tabular-nums">
                      {formatInt(item.orderCount)} pesanan
                    </p>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] text-[#6F5A4A]">Rata-rata / mgg</p>
                    <p className="font-bold text-[#2B1A10] tabular-nums">
                      {formatAvgBoxPerWeek(item.avgBoxPerWeek)} box
                    </p>
                    <p className="text-[11px] text-[#6F5A4A] tabular-nums">
                      {formatInt(item.qtyPcs)} pcs
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="rounded-xl border border-[#EADCCB] bg-[#FFF6EC] p-4 space-y-1.5">
        <div className="flex items-center gap-2 text-[#8F241A]">
          <Icon name="info" size={16} className="shrink-0" />
          <h3 className="text-[13px] font-bold">Catatan Perhitungan Stok Kemasan</h3>
        </div>
        <p className="text-[13px] text-[#2B1A10] leading-relaxed">{PACKAGING_METHODOLOGY_NOTE}</p>
        <p className="text-[12px] text-[#6F5A4A]">
          Pesanan berstatus Dibatalkan dikecualikan dari rata-rata box aktif maupun estimasi cadangan kardus.
        </p>
      </div>
    </article>
  );
}
