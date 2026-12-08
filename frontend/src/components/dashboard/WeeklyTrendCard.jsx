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

export default function WeeklyTrendCard({ data = [], className = '' }) {
  const safeData = Array.isArray(data) ? data : [];
  const hasData = safeData.length > 0;

  return (
    <article
      aria-label="Grafik Tren Permintaan Mingguan"
      className={`rounded-2xl bg-white border border-[#EADCCB] shadow-2xs p-5 sm:p-6 space-y-4 ${className}`}
    >
      <CardHeader
        title="Tren Permintaan Mingguan"
        subtitle="Jumlah pesanan aktif per minggu"
        icon="trend"
      />

      {hasData ? (
        <div className="h-[224px] w-full min-w-0">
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
