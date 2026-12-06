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

const formatInt = (value) => (Number(value) || 0).toLocaleString('id-ID');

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
      className={`rounded-2xl bg-white border border-[#EADCCB] p-6 space-y-4 ${className}`}
    >
      <div className="flex items-center gap-2.5">
        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFE9D9] text-[#AE3024]">
          <Icon name="trend" size={19} />
        </span>
        <div className="min-w-0">
          <h2 className="font-heading text-[16px] font-semibold leading-snug text-[#2B1A10]">
            Tren Permintaan Mingguan
          </h2>
          <p className="text-[12px] text-[#6F5A4A]">Jumlah pesanan aktif per minggu</p>
        </div>
      </div>

      {hasData ? (
        <div className="h-[220px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={safeData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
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
      ) : (
        <div
          role="status"
          className="h-[220px] rounded-xl border border-dashed border-[#EADCCB] bg-[#FBF4EA] flex flex-col items-center justify-center text-center px-4"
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
