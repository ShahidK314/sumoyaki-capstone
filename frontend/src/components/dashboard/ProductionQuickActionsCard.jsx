import React from 'react';
import { Link } from 'react-router-dom';
import {
  Icon,
  ProductGlyph,
  SumoyakiFoodIllustration,
} from '../icons/SumoyakiIcons';
import { TOPPING_OPTIONS } from '../../constants/orderDomain';
import { CardHeader, formatInt } from './ProductPortionCard';
import { calculatePackagingStock } from '../../utils/packagingRecommendation';

const QUICK_ACTIONS = [
  {
    to: '/admin/orders',
    label: 'Daftar Pesanan',
    desc: 'Pantau status & bayar',
    icon: 'orders',
    primary: false,
  },
  {
    to: '/admin/orders/new',
    label: 'Catat Pesanan',
    desc: 'Input pesanan manual',
    icon: 'edit',
    primary: true,
  },
  {
    to: '/admin/ai-extract',
    label: 'Input Cepat Chat AI',
    desc: 'Ekstrak chat WA',
    icon: 'spark',
    primary: false,
  },
  {
    to: '/admin/analytics',
    label: 'Analisis Lengkap',
    desc: 'Box & tren mingguan',
    icon: 'trend',
    primary: false,
  },
];

export default function ProductionQuickActionsCard({
  takoyakiSizes = [],
  okonomiyaki = {},
  toppings = [],
  totalOrders = 0,
  weeklyTrends = [],
}) {
  const safeSizes = Array.isArray(takoyakiSizes) ? takoyakiSizes : [];
  const safeToppings = Array.isArray(toppings) ? toppings : [];
  const packaging = calculatePackagingStock({
    takoyakiSizes: safeSizes,
    okonomiyaki,
    weeklyTrends,
  });

  const takoyakiBoxes = safeSizes.reduce((acc, s) => acc + (Number(s.box_quantity) || 0), 0);
  const takoyakiPcs = safeSizes.reduce(
    (acc, s) => acc + (Number(s.qty_pcs) || (Number(s.box_quantity) || 0) * (Number(s.pieces_per_box) || 0)),
    0
  );
  const okoBoxes = Number(okonomiyaki?.box_quantity) || 0;
  const okoPcs = Number(okonomiyaki?.qty_pcs) || okoBoxes * (Number(okonomiyaki?.pieces_per_box) || 1);

  const totalBoxes = takoyakiBoxes + okoBoxes;
  const totalPcs = takoyakiPcs + okoPcs;

  const topSize = [...safeSizes].sort((a, b) => (Number(b.order_count) || 0) - (Number(a.order_count) || 0))[0] || null;
  const topToppingRaw =
    [...safeToppings].sort((a, b) => (Number(b.order_count) || 0) - (Number(a.order_count) || 0))[0] || null;
  const topToppingToken = topToppingRaw?.topping_option ? TOPPING_OPTIONS[topToppingRaw.topping_option] : null;
  const topToppingShare =
    topToppingRaw?.share_pct > 0
      ? Math.round(topToppingRaw.share_pct)
      : totalOrders > 0 && topToppingRaw
        ? Math.round(((Number(topToppingRaw.order_count) || 0) / totalOrders) * 100)
        : 0;

  return (
    <article
      aria-label="Kartu Ringkasan Produksi dan Pintasan Cepat"
      className="rounded-2xl bg-white border border-[#EADCCB] shadow-2xs p-5 sm:p-6 space-y-5 md:col-span-2 xl:col-span-3"
    >
      <div className="flex items-center justify-between gap-4">
        <CardHeader
          title="Ringkasan Produksi & Pintasan Cepat"
          subtitle="Volume produksi aktif, varian favorit, dan akses cepat operasional harian"
          icon="dash"
        />

        <div
          aria-hidden="true"
          className="hidden lg:flex items-center gap-3 rounded-2xl border border-[#EADCCB] bg-[#FFF6EC] px-3.5 py-2 shrink-0"
        >
          <SumoyakiFoodIllustration className="w-[66px] h-auto shrink-0" />
          <div className="text-right leading-tight">
            <p className="text-[11px] font-bold uppercase tracking-[0.05em] text-[#8F241A]">
              Varian Sumoyaki
            </p>
            <p className="text-[11px] text-[#6F5A4A] mt-0.5">
              Takoyaki 5 · 10 · 15 pcs
            </p>
            <p className="text-[11px] text-[#6F5A4A]">Okonomiyaki 1 pcs</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* Ringkasan Produksi (6 cols on xl) */}
        <div className="xl:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="rounded-xl border border-[#EADCCB] bg-[#FBF4EA] p-4 flex flex-col justify-between gap-2">
            <p className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#6F5A4A]">
              Total Produksi Aktif
            </p>
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="font-heading text-[32px] font-semibold leading-none text-[#2B1A10] tabular-nums">
                {formatInt(totalBoxes)}
              </span>
              <span className="text-[13px] font-semibold text-[#6F5A4A]">box</span>
            </div>
            <p className="text-[12px] text-[#6F5A4A] tabular-nums">
              Takoyaki {formatInt(takoyakiBoxes)} box · Okonomiyaki {formatInt(okoBoxes)} box
            </p>
          </div>

          <div className="rounded-xl border border-[#EADCCB] bg-[#FBF4EA] p-4 flex flex-col justify-between gap-2">
            <p className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#6F5A4A]">
              Total Pcs Produksi
            </p>
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="font-heading text-[32px] font-semibold leading-none text-[#2B1A10] tabular-nums">
                {formatInt(totalPcs)}
              </span>
              <span className="text-[13px] font-semibold text-[#6F5A4A]">pcs</span>
            </div>
            <p className="text-[12px] text-[#6F5A4A] tabular-nums">
              Takoyaki {formatInt(takoyakiPcs)} pcs · Okonomiyaki {formatInt(okoPcs)} pcs
            </p>
          </div>

          <div className="rounded-xl border border-[#EADCCB] bg-[#FFF6EC] p-4 flex flex-col justify-between gap-2">
            <p className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#6F5A4A]">
              Varian Ukuran Terlaris
            </p>
            <div className="space-y-1">
              <p className="font-heading text-[18px] font-semibold text-[#2B1A10] leading-snug">
                {topSize ? `Takoyaki ${topSize.title} (${topSize.pieces_per_box} pcs)` : 'Belum ada data'}
              </p>
              {topSize && (
                <p className="text-[12px] text-[#6F5A4A] tabular-nums">
                  {formatInt(topSize.order_count)} pesanan · {formatInt(topSize.box_quantity)} box ({topSize.share_pct}% porsi Takoyaki)
                </p>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-[#EADCCB] bg-[#FFF6EC] p-4 flex flex-col justify-between gap-2">
            <p className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#6F5A4A]">
              Topping Terlaris
            </p>
            <div className="space-y-1.5">
              {topToppingRaw ? (
                <>
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[13px] font-bold"
                      style={{
                        backgroundColor: topToppingToken?.bgColor || '#FFE9D9',
                        color: topToppingToken?.textColor || '#8F241A',
                      }}
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: topToppingToken?.dotColor || '#AE3024' }}
                        aria-hidden="true"
                      />
                      {topToppingToken?.label || topToppingRaw.label}
                    </span>
                    <span className="text-[13px] font-bold text-[#2B1A10] tabular-nums">
                      {topToppingShare}%
                    </span>
                  </div>
                  <p className="text-[12px] text-[#6F5A4A] tabular-nums">
                    {formatInt(topToppingRaw.order_count)} pesanan aktif
                    {topToppingRaw.box_count ? ` · ${formatInt(topToppingRaw.box_count)} box` : ''}
                  </p>
                </>
              ) : (
                <p className="text-[14px] font-semibold text-[#6F5A4A]">Belum ada data</p>
              )}
            </div>
          </div>
        </div>

        {/* Pintasan Cepat (6 cols on xl) */}
        <div className="xl:col-span-6 flex flex-col justify-between gap-3 rounded-xl border border-[#EADCCB] bg-[#FBF4EA]/70 p-4">
          <div>
            <h3 className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#6F5A4A]">
              Pintasan Cepat Operasional
            </h3>
            <p className="text-[12px] text-[#6F5A4A] mt-0.5">
              Akses langsung ke alur pencatatan dan analisis mendalam.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {QUICK_ACTIONS.map((action) => (
              <Link
                key={action.to}
                to={action.to}
                className={`group flex items-center gap-3 min-h-[56px] rounded-xl px-3.5 py-2.5 border transition-colors ${
                  action.primary
                    ? 'bg-[#AE3024] border-[#8F241A] text-white hover:bg-[#8F241A]'
                    : 'bg-white border-[#EADCCB] text-[#2B1A10] hover:bg-[#FFF6EC] hover:border-[#D8C5B0]'
                }`}
              >
                <span
                  className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                    action.primary
                      ? 'bg-white/15 text-[#F9CB4B]'
                      : 'bg-[#FFE9D9] text-[#AE3024]'
                  }`}
                >
                  <Icon name={action.icon} size={18} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[13px] font-bold leading-tight truncate">
                    {action.label}
                  </span>
                  <span
                    className={`block text-[11px] leading-tight mt-0.5 truncate ${
                      action.primary ? 'text-[#FFE9D9]' : 'text-[#6F5A4A]'
                    }`}
                  >
                    {action.desc}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Ringkasan Jumlah Box & Kemasan per Ukuran */}
      <section
        aria-label="Ringkasan Jumlah Box dan Kemasan per Ukuran"
        className="border-t border-[#EADCCB] pt-4 space-y-3.5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#6F5A4A]">
              Ringkasan Jumlah Box &amp; Kemasan per Ukuran
            </h3>
            <p className="text-[12px] text-[#6F5A4A] mt-0.5">
              Box aktif dan estimasi kardus/minggu (+{packaging.bufferPct}% cadangan) untuk 4 varian kemasan
              {packaging.hasActiveData ? ` · ${formatInt(packaging.activeWeeks)} minggu aktif` : ''}
            </p>
          </div>
          <Link
            to="/admin/analytics#rekomendasi-stok-kemasan"
            className="inline-flex items-center justify-center sm:justify-start gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl border border-[#EADCCB] bg-[#FFF6EC] text-[12px] font-bold text-[#8F241A] hover:bg-[#FFE9D9] hover:border-[#D8C5B0] transition-colors shrink-0 self-start sm:self-auto"
          >
            <Icon name="box" size={14} />
            <span>Detail stok kemasan</span>
          </Link>
        </div>

        {!packaging.hasActiveData ? (
          <div
            role="status"
            className="rounded-xl border border-dashed border-[#EADCCB] bg-[#FBF4EA] px-4 py-5 text-center"
          >
            <p className="text-[13px] font-semibold text-[#2B1A10]">
              Belum ada box pesanan aktif pada periode ini
            </p>
            <p className="text-[12px] text-[#6F5A4A] mt-0.5">
              Pesanan berstatus Dibatalkan tidak dihitung dalam ringkasan kemasan.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {packaging.items.map((item) => (
              <div
                key={item.key}
                data-testid={`dashboard-packaging-${item.key}`}
                className="rounded-xl border border-[#EADCCB] bg-[#FBF4EA]/60 p-3.5 flex flex-col justify-between gap-2.5 min-w-0"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <ProductGlyph productType={item.productType} size={28} />
                    <span className="text-[13px] font-bold text-[#2B1A10] leading-tight truncate">
                      {item.label}
                    </span>
                  </div>
                  <span
                    className="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-bold shrink-0"
                    style={{
                      backgroundColor: item.badgeBg,
                      color: item.badgeText,
                    }}
                  >
                    {item.piecesPerBox} pcs
                  </span>
                </div>

                <div>
                  <div className="flex items-baseline justify-between gap-2 flex-wrap">
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-heading text-[24px] font-semibold leading-none text-[#2B1A10] tabular-nums">
                        {formatInt(item.totalBox)}
                      </span>
                      <span className="text-[12px] font-semibold text-[#6F5A4A]">box</span>
                    </div>
                    <span className="text-[11px] font-bold text-[#6F5A4A] tabular-nums whitespace-nowrap">
                      {item.boxSharePct}% total box
                    </span>
                  </div>
                  <p className="text-[11px] text-[#6F5A4A] tabular-nums mt-1">
                    {formatInt(item.orderCount)} pesanan · {formatInt(item.qtyPcs)} pcs
                  </p>
                </div>

                <div className="pt-2 border-t border-[#EADCCB] flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-[#6F5A4A]">Est. stok/mgg</span>
                  <span className="font-bold text-[#8F241A] tabular-nums">
                    {formatInt(item.recommendedPerWeek)} kardus
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </article>
  );
}
