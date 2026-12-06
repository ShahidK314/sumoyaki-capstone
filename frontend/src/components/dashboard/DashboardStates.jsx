import React from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../icons/SumoyakiIcons';

export function DashboardEmptyState({ onReset }) {
  return (
    <section
      role="status"
      aria-label="Dashboard kosong"
      className="rounded-2xl bg-white border border-[#EADCCB] p-8 text-center space-y-4"
    >
      <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF6EC] text-[#AE3024] border border-[#EADCCB]">
        <Icon name="cal" size={22} />
      </div>
      <div className="space-y-1.5 max-w-md mx-auto">
        <h2 className="font-heading text-[18px] font-semibold text-[#2B1A10]">
          Belum ada data pesanan pada periode ini
        </h2>
        <p className="text-[14px] text-[#6F5A4A]">
          Tidak ada pesanan yang cocok dengan filter Bulan dan Tahun yang dipilih. Ubah periode atau
          reset filter untuk melihat ringkasan lainnya.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="min-h-[44px] px-4 rounded-xl bg-[#AE3024] text-white text-[14px] font-semibold hover:bg-[#8F241A] transition-colors cursor-pointer"
          >
            Reset Filter
          </button>
        )}
        <Link
          to="/admin/orders"
          className="inline-flex items-center min-h-[44px] px-4 rounded-xl border border-[#EADCCB] bg-white text-[14px] font-semibold text-[#2B1A10] hover:bg-[#FFF6EC] transition-colors"
        >
          Kelola Pesanan
        </Link>
      </div>
    </section>
  );
}

export function DashboardErrorState({ error, onRetry }) {
  const code = error?.code || error?.error || '';
  const isAnalyticsUnavailable =
    error?.status === 502 || String(code).toUpperCase() === 'ANALYTICS_UNAVAILABLE';

  const title = isAnalyticsUnavailable
    ? 'Layanan analisis sedang tidak tersedia'
    : 'Gagal memuat ringkasan dashboard';

  const description = isAnalyticsUnavailable
    ? 'Sumber hasil analisis belum dapat dijangkau saat ini (502 ANALYTICS_UNAVAILABLE). Anda tetap dapat mencatat dan mengelola pesanan seperti biasa.'
    : error?.message ||
      'Terjadi kendala saat mengambil data analisis. Pengelolaan pesanan tetap dapat digunakan.';

  return (
    <section
      role="alert"
      aria-label="Gagal memuat analisis"
      className="rounded-2xl bg-[#FFF8F6] border border-[#F3C6BE] p-6 sm:p-8 space-y-4"
    >
      <div className="flex items-start gap-3.5">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFE9D9] text-[#AE3024]">
          <Icon name="info" size={20} />
        </span>
        <div className="space-y-1">
          <h2 className="font-heading text-[18px] font-semibold text-[#2B1A10]">{title}</h2>
          <p className="text-[14px] text-[#6F5A4A] leading-relaxed">{description}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="min-h-[44px] px-4 rounded-xl bg-[#AE3024] text-white text-[14px] font-semibold hover:bg-[#8F241A] transition-colors cursor-pointer"
          >
            Coba Lagi
          </button>
        )}
        <Link
          to="/admin/orders"
          className="inline-flex items-center min-h-[44px] px-4 rounded-xl border border-[#EADCCB] bg-white text-[14px] font-semibold text-[#2B1A10] hover:bg-[#FFF6EC] transition-colors"
        >
          Buka Daftar Pesanan
        </Link>
      </div>
    </section>
  );
}
