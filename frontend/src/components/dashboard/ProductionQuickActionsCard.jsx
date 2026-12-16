import React from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../icons/SumoyakiIcons';
import { TOPPING_OPTIONS } from '../../constants/orderDomain';
import { CardHeader, formatInt } from './ProductPortionCard';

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
}) {
  const safeSizes = Array.isArray(takoyakiSizes) ? takoyakiSizes : [];
  const safeToppings = Array.isArray(toppings) ? toppings : [];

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
      <CardHeader
        title="Ringkasan Produksi & Pintasan Cepat"
        subtitle="Volume produksi aktif, varian favorit, dan akses cepat operasional harian"
        icon="dash"
      />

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
    </article>
  );
}
