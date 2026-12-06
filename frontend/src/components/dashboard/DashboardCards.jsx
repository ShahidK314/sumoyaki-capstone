import React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Icon } from '../icons/SumoyakiIcons';
import { TOPPING_OPTIONS } from '../../constants/orderDomain';
import {
  DASHBOARD_MONTH_OPTIONS,
  DASHBOARD_YEAR_OPTIONS,
} from '../../utils/mockDashboardService';

const formatInt = (value) => {
  const num = Number(value) || 0;
  return num.toLocaleString('id-ID');
};

function CardHeader({ title, subtitle, icon, onDark = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <span
        className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
          onDark ? 'bg-white/20 text-white' : 'bg-[#FFE9D9] text-[#AE3024]'
        }`}
      >
        <Icon name={icon} size={19} />
      </span>
      <div className="min-w-0">
        <h2
          className={`font-heading text-[16px] font-semibold leading-snug ${
            onDark ? 'text-white' : 'text-[#2B1A10]'
          }`}
        >
          {title}
        </h2>
        {subtitle && (
          <p className={`text-[12px] ${onDark ? 'text-[#FFE9D9]' : 'text-[#6F5A4A]'}`}>
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}

function MetricProgressBar({ label, value, max, color, badgeBg, badgeText, totalForPct = null }) {
  const safeMax = max > 0 ? max : 1;
  const widthPct = value > 0 ? Math.max(4, Math.min(100, Math.round((value / safeMax) * 100))) : 0;
  const pct = totalForPct && totalForPct > 0 ? Math.round((value / totalForPct) * 100) : null;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-[14px]">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: color }}
            aria-hidden="true"
          />
          {badgeBg ? (
            <span
              className="inline-flex items-center rounded-md px-2 py-0.5 text-[12px] font-bold"
              style={{ backgroundColor: badgeBg, color: badgeText || color }}
            >
              {label}
            </span>
          ) : (
            <span className="font-semibold text-[#2B1A10] truncate">{label}</span>
          )}
        </div>
        <div className="flex items-baseline gap-1.5 shrink-0 tabular-nums">
          <span className="font-bold text-[#2B1A10]">{formatInt(value)}</span>
          {pct !== null && <span className="text-[12px] text-[#6F5A4A]">{pct}%</span>}
        </div>
      </div>
      <div className="h-2 w-full rounded-full bg-[#EFE8DF] overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${widthPct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

export function DashboardFilterBar({ month, year, onMonthChange, onYearChange, onReset }) {
  return (
    <section
      aria-label="Filter Dashboard"
      className="flex flex-col lg:flex-row lg:items-center justify-between gap-3"
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <label className="inline-flex items-center gap-2 min-h-[44px] px-3 rounded-xl bg-white border border-[#EADCCB] text-[13px] text-[#6F5A4A]">
          <Icon name="cal" size={16} className="text-[#6F5A4A]" />
          <span>Bulan:</span>
          <select
            aria-label="Filter Bulan"
            value={month}
            onChange={(e) => onMonthChange(e.target.value)}
            className="bg-transparent font-bold text-[#2B1A10] text-[14px] focus:outline-none cursor-pointer pr-1"
          >
            {DASHBOARD_MONTH_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="inline-flex items-center gap-2 min-h-[44px] px-3 rounded-xl bg-white border border-[#EADCCB] text-[13px] text-[#6F5A4A]">
          <span>Tahun:</span>
          <select
            aria-label="Filter Tahun"
            value={year}
            onChange={(e) => onYearChange(e.target.value)}
            className="bg-transparent font-bold text-[#2B1A10] text-[14px] focus:outline-none cursor-pointer pr-1"
          >
            {DASHBOARD_YEAR_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={onReset}
          className="min-h-[44px] px-4 rounded-xl border border-[#EADCCB] bg-white text-[14px] font-semibold text-[#2B1A10] hover:bg-[#FFF6EC] transition-colors cursor-pointer"
        >
          Reset
        </button>
      </div>

      <p className="inline-flex items-center gap-2 text-[12px] text-[#6F5A4A]">
        <Icon name="info" size={16} className="text-[#6F5A4A]" />
        <span>Pesanan Dibatalkan tidak dihitung dalam metrik permintaan.</span>
      </p>
    </section>
  );
}

export function DemandRecapCard({ totalOrders, products = [], toppings = [] }) {
  const safeTotal = Number(totalOrders) || 0;
  const toppingList = [
    { key: 'OCTOPUS', token: TOPPING_OPTIONS.OCTOPUS },
    { key: 'KEJU', token: TOPPING_OPTIONS.KEJU },
    { key: 'CAMPUR', token: TOPPING_OPTIONS.CAMPUR },
  ].map(({ key, token }) => {
    const found = toppings.find((t) => t.topping_option === key);
    return {
      key,
      label: token.label,
      value: found?.order_count ?? 0,
      color: token.dotColor,
      badgeBg: token.bgColor,
      badgeText: token.textColor,
    };
  });

  const tako = products.find((p) => p.product_type === 'TAKOYAKI')?.order_count ?? 0;
  const oko = products.find((p) => p.product_type === 'OKONOMIYAKI')?.order_count ?? 0;

  return (
    <article
      aria-label="Kartu Rekap Permintaan"
      className="rounded-2xl bg-white border border-[#EADCCB] p-6 space-y-5 xl:col-span-2 md:col-span-2"
    >
      <CardHeader
        title="Rekap Permintaan"
        subtitle="Total pesanan berdasarkan produk dan topping"
        icon="orders"
      />

      <div className="flex items-center gap-3">
        <span className="font-heading text-[40px] sm:text-[44px] font-semibold leading-none text-[#2B1A10] tabular-nums">
          {formatInt(safeTotal)}
        </span>
        <span className="text-[12px] text-[#6F5A4A] leading-snug">
          pesanan aktif
          <br />
          (Diproses + Selesai)
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-3.5">
          <h3 className="text-[12px] font-bold uppercase tracking-wider text-[#6F5A4A]">Produk</h3>
          <MetricProgressBar
            label="Takoyaki"
            value={tako}
            max={safeTotal}
            color="#AE3024"
            totalForPct={safeTotal}
          />
          <MetricProgressBar
            label="Okonomiyaki"
            value={oko}
            max={safeTotal}
            color="#F4B63F"
            totalForPct={safeTotal}
          />
        </div>

        <div className="space-y-3.5">
          <h3 className="text-[12px] font-bold uppercase tracking-wider text-[#6F5A4A]">Topping</h3>
          {toppingList.map((item) => (
            <MetricProgressBar
              key={item.key}
              label={item.label}
              value={item.value}
              max={safeTotal}
              color={item.color}
              badgeBg={item.badgeBg}
              badgeText={item.badgeText}
              totalForPct={safeTotal}
            />
          ))}
        </div>
      </div>
    </article>
  );
}

export function PaymentStatusCard({ paymentSummary, cancelledCount = 0 }) {
  const lunas = Number(paymentSummary?.LUNAS) || 0;
  const belum = Number(paymentSummary?.BELUM_DIBAYAR) || 0;
  const total = Number(paymentSummary?.total_operational_orders) || lunas + belum;
  const lunasPct = total > 0 ? Math.round((lunas / total) * 100) : 0;
  const belumPct = total > 0 ? Math.round((belum / total) * 100) : 0;

  return (
    <article
      aria-label="Kartu Status Pembayaran"
      className="rounded-2xl bg-[#AE3024] text-white p-6 space-y-4 xl:col-span-1 md:col-span-2 flex flex-col justify-between"
    >
      <div className="space-y-4">
        <CardHeader
          title="Status Pembayaran"
          subtitle="Dipisahkan dari status pesanan"
          icon="receipt"
          onDark
        />

        <div className="flex items-center gap-3">
          <span className="font-heading text-[40px] sm:text-[44px] font-semibold leading-none text-white tabular-nums">
            {formatInt(total)}
          </span>
          <span className="text-[12px] text-[#FFE9D9] leading-snug">
            total pesanan operasional
            <br />
            (termasuk {formatInt(cancelledCount)} Dibatalkan)
          </span>
        </div>

        <div className="h-3 w-full rounded-full bg-white/25 overflow-hidden">
          <div
            className="h-full rounded-full bg-white transition-all duration-300"
            style={{ width: `${lunasPct}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-1">
        <div className="rounded-xl bg-white/15 p-3.5 space-y-1">
          <p className="text-[13px] font-bold text-[#FFE9D9]">Lunas</p>
          <p className="font-heading text-[28px] font-semibold leading-tight text-white tabular-nums">
            {formatInt(lunas)}
          </p>
          <p className="text-[12px] text-[#FFE9D9]">{lunasPct}% dari total</p>
        </div>

        <div className="rounded-xl bg-white/15 p-3.5 space-y-1">
          <p className="text-[13px] font-bold text-[#FFE9D9]">Belum Dibayar</p>
          <p className="font-heading text-[28px] font-semibold leading-tight text-white tabular-nums">
            {formatInt(belum)}
          </p>
          <p className="text-[12px] text-[#FFE9D9]">{belumPct}% dari total</p>
        </div>
      </div>
    </article>
  );
}

export function ProductPortionCard({
  title,
  piecesPerBox,
  categoryLabel = 'Takoyaki',
  portionLabel = 'Porsi dari Takoyaki',
  orderCount = 0,
  boxQuantity = 0,
  qtyPcs = 0,
  sharePct = 0,
  toppings = {},
  className = '',
}) {
  const safeOrders = Number(orderCount) || 0;
  const toppingItems = [
    { key: 'OCTOPUS', token: TOPPING_OPTIONS.OCTOPUS },
    { key: 'KEJU', token: TOPPING_OPTIONS.KEJU },
    { key: 'CAMPUR', token: TOPPING_OPTIONS.CAMPUR },
  ];

  return (
    <article
      aria-label={`Kartu ${title}`}
      className={`rounded-2xl bg-white border border-[#EADCCB] p-6 space-y-3.5 ${className}`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <h2 className="font-heading text-[16px] font-semibold text-[#2B1A10]">{title}</h2>
          <span className="inline-flex items-center rounded-full bg-[#FFE9D9] px-2.5 py-0.5 text-[12px] font-bold text-[#8F241A]">
            {piecesPerBox} pcs / box
          </span>
        </div>
        <span className="text-[12px] text-[#6F5A4A] shrink-0">{categoryLabel}</span>
      </div>

      <div className="flex items-baseline gap-2">
        <span className="font-heading text-[36px] font-semibold leading-none text-[#2B1A10] tabular-nums">
          {formatInt(safeOrders)}
        </span>
        <span className="text-[13px] text-[#6F5A4A]">pesanan</span>
      </div>

      <div className="grid grid-cols-3 gap-2 pt-0.5">
        <div>
          <p className="text-[11px] text-[#6F5A4A]">Jumlah box</p>
          <p className="text-[15px] font-bold text-[#2B1A10] tabular-nums">{formatInt(boxQuantity)}</p>
        </div>
        <div>
          <p className="text-[11px] text-[#6F5A4A]">Total pcs</p>
          <p className="text-[15px] font-bold text-[#2B1A10] tabular-nums">{formatInt(qtyPcs)}</p>
        </div>
        <div>
          <p className="text-[11px] text-[#6F5A4A]">{portionLabel}</p>
          <p className="text-[15px] font-bold text-[#2B1A10] tabular-nums">{sharePct}%</p>
        </div>
      </div>

      <hr className="border-[#EADCCB]" />

      <div className="space-y-2.5">
        {toppingItems.map(({ key, token }) => (
          <MetricProgressBar
            key={key}
            label={token.label}
            value={Number(toppings?.[key]) || 0}
            max={safeOrders}
            color={token.dotColor}
            badgeBg={token.bgColor}
            badgeText={token.textColor}
          />
        ))}
      </div>
    </article>
  );
}

function WeeklyTrendTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }
  const item = payload[0]?.payload;
  return (
    <div className="rounded-xl bg-[#2B1A10] px-3 py-2 text-white shadow-md">
      <p className="text-[11px] text-[#E9D8C6]">{item?.date_range || item?.week_label}</p>
      <p className="text-[13px] font-bold tabular-nums">{formatInt(item?.order_count)} pesanan</p>
    </div>
  );
}

export function WeeklyTrendCard({ data = [], className = '' }) {
  return (
    <article
      aria-label="Grafik Tren Permintaan Mingguan"
      className={`rounded-2xl bg-white border border-[#EADCCB] p-6 space-y-4 ${className}`}
    >
      <CardHeader
        title="Tren Permintaan Mingguan"
        subtitle="Jumlah pesanan aktif per minggu"
        icon="trend"
      />

      <div className="h-[220px] w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 4" stroke="#F1E6D7" vertical={false} />
            <XAxis
              dataKey="week_label"
              tick={{ fill: '#6F5A4A', fontSize: 11 }}
              axisLine={{ stroke: '#EADCCB' }}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: '#6F5A4A', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<WeeklyTrendTooltip />} />
            <Area
              type="monotone"
              dataKey="order_count"
              stroke="#AE3024"
              strokeWidth={3}
              fill="#AE3024"
              fillOpacity={0.12}
              dot={{ r: 3.5, fill: '#FFFFFF', stroke: '#AE3024', strokeWidth: 2 }}
              activeDot={{ r: 6, fill: '#FFFFFF', stroke: '#AE3024', strokeWidth: 3 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </article>
  );
}

export function DashboardSkeleton() {
  return (
    <div
      role="status"
      aria-label="Memuat ringkasan dashboard"
      className="space-y-4 animate-pulse"
    >
      <div className="h-11 w-full max-w-lg rounded-xl bg-[#EFE8DF]" />
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <div className="h-72 rounded-2xl bg-[#EFE8DF] md:col-span-2 xl:col-span-2" />
        <div className="h-72 rounded-2xl bg-[#EFE8DF] md:col-span-2 xl:col-span-1" />
        <div className="h-64 rounded-2xl bg-[#EFE8DF]" />
        <div className="h-64 rounded-2xl bg-[#EFE8DF]" />
        <div className="h-64 rounded-2xl bg-[#EFE8DF]" />
        <div className="h-72 rounded-2xl bg-[#EFE8DF] md:col-span-2 xl:col-span-2" />
        <div className="h-72 rounded-2xl bg-[#EFE8DF]" />
      </div>
    </div>
  );
}
