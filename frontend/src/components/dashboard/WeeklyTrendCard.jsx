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
import { CardHeader, formatInt } from './ProductPortionCard';

export function WeeklyTrendTooltip({ active, payload }) {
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

export default function WeeklyTrendCard({
  data = [],
  className = '',
  showSummaryMetrics = false,
}) {
  const safeData = Array.isArray(data) ? data : [];
  const hasData = safeData.length > 0;

  const weekCount = safeData.length;
  const totalOrders = safeData.reduce((sum, item) => sum + (Number(item?.order_count) || 0), 0);
  const avgPerWeek =
    weekCount > 0
      ? (totalOrders / weekCount).toLocaleString('id-ID', {
          minimumFractionDigits: totalOrders % weekCount === 0 ? 0 : 1,
          maximumFractionDigits: 1,
        })
      : '0';
  const peakWeek = hasData
    ? safeData.reduce(
        (best, item) => ((Number(item?.order_count) || 0) > (Number(best?.order_count) || 0) ? item : best),
        safeData[0]
      )
    : null;

  return (
    <article
      aria-label="Grafik Tren Permintaan Mingguan"
      className={`rounded-2xl bg-white border border-[#EADCCB] shadow-2xs p-5 sm:p-6 space-y-4 ${className}`}
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <CardHeader
          title="Tren Permintaan Mingguan"
          subtitle="Jumlah pesanan aktif per minggu"
          icon="trend"
        />

        {showSummaryMetrics && hasData && (
          <div
            aria-label="Ringkasan Metrik Tren Mingguan"
            className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 lg:min-w-[460px]"
          >
            <div className="rounded-xl border border-[#EADCCB] bg-[#FBF4EA] px-3.5 py-2.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.05em] text-[#6F5A4A]">
                Minggu Pengantaran
              </p>
              <p className="font-heading text-[18px] font-semibold text-[#2B1A10] tabular-nums mt-0.5">
                {formatInt(weekCount)} minggu
              </p>
            </div>
            <div className="rounded-xl border border-[#EADCCB] bg-[#FBF4EA] px-3.5 py-2.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.05em] text-[#6F5A4A]">
                Rata-rata / Minggu
              </p>
              <p className="font-heading text-[18px] font-semibold text-[#2B1A10] tabular-nums mt-0.5">
                {avgPerWeek} pesanan
              </p>
            </div>
            <div className="rounded-xl border border-[#F3C6BE] bg-[#FFF6EC] px-3.5 py-2.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.05em] text-[#8F241A]">
                Pekan Puncak
              </p>
              <p className="font-heading text-[18px] font-semibold text-[#AE3024] tabular-nums mt-0.5">
                {peakWeek?.week_label}{' '}
                <span className="text-[13px] font-bold text-[#2B1A10]">
                  ({formatInt(peakWeek?.order_count)} pesanan)
                </span>
              </p>
            </div>
          </div>
        )}
      </div>

      {hasData ? (
        <div className={`${showSummaryMetrics ? 'h-[248px]' : 'h-[224px]'} w-full min-w-0`}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={safeData} margin={{ top: 12, right: 20, left: -12, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 4" stroke="#F1E6D7" vertical={false} />
              <XAxis
                dataKey="week_label"
                padding={{ left: 8, right: 10 }}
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
      ) : (
        <div
          role="status"
          className="h-[224px] rounded-xl border border-dashed border-[#EADCCB] bg-[#FBF4EA] flex flex-col items-center justify-center text-center px-4"
        >
          <p className="text-[14px] font-semibold text-[#2B1A10]">
            Belum ada tren permintaan mingguan pada periode ini
          </p>
          <p className="text-[12px] text-[#6F5A4A] mt-1">
            Ubah filter Bulan atau Tahun untuk melihat pergerakan pesanan aktif per minggu.
          </p>
        </div>
      )}
    </article>
  );
}
