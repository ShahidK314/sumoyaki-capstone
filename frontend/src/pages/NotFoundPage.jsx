import React from 'react';
import { Link } from 'react-router-dom';
import PublicShell from '../components/layout/PublicShell';
import { Icon } from '../components/icons/SumoyakiIcons';

export default function NotFoundPage() {
  return (
    <PublicShell
      headerAction={
        <Link
          to="/lacak"
          className="inline-flex items-center gap-1.5 sm:gap-2 max-w-full min-h-[44px] px-2.5 sm:px-3.5 py-2 rounded-xl bg-[#8F241A] border border-[#F9CB4B] text-[#F9CB4B] text-[12px] sm:text-[13px] font-bold whitespace-nowrap hover:bg-[#7A1E15] transition-colors focus-visible:outline-[#F9CB4B]"
        >
          <Icon name="receipt" size={15} />
          <span>Lacak Pesanan</span>
        </Link>
      }
      mainClassName="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-12 sm:py-16 flex items-center justify-center"
    >
      <section
        aria-labelledby="not-found-heading"
        className="w-full rounded-2xl bg-white border border-[#EADCCB] p-6 sm:p-10 text-center space-y-5 shadow-sm"
      >
        <div className="mx-auto w-14 h-14 rounded-2xl bg-[#FFE9D9] text-[#AE3024] inline-flex items-center justify-center">
          <Icon name="alert" size={28} />
        </div>

        <div className="space-y-2">
          <p className="text-[12px] font-bold uppercase tracking-wider text-[#8F241A]">
            Kesalahan 404
          </p>
          <h1
            id="not-found-heading"
            className="font-heading text-[24px] sm:text-[30px] font-semibold text-[#2B1A10]"
          >
            Halaman Tidak Ditemukan
          </h1>
          <p className="text-[14px] sm:text-[15px] text-[#6F5A4A] max-w-md mx-auto leading-relaxed">
            Alamat halaman yang Anda buka tidak tersedia atau sudah dipindahkan. Silakan kembali ke beranda atau lacak pesanan Anda.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 rounded-xl bg-[#AE3024] text-white text-[14px] font-bold hover:bg-[#8F241A] transition-colors"
          >
            <Icon name="home" size={18} />
            <span>Kembali ke Beranda</span>
          </Link>
          <Link
            to="/lacak"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 rounded-xl bg-white border border-[#EADCCB] text-[#2B1A10] text-[14px] font-bold hover:bg-[#FFF6EC] transition-colors"
          >
            <Icon name="receipt" size={18} />
            <span>Lacak Pesanan</span>
          </Link>
        </div>
      </section>
    </PublicShell>
  );
}
