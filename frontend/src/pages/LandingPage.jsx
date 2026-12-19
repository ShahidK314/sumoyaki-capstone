import React from 'react';
import { Link } from 'react-router-dom';
import PublicShell from '../components/layout/PublicShell';
import {
  Icon,
  ProductGlyph,
  SeigaihaPattern,
  SumoyakiFoodIllustration,
} from '../components/icons/SumoyakiIcons';

const FEATURE_ITEMS = [
  {
    icon: 'spark',
    title: 'Input Cepat Chat AI',
    desc: 'Ekstrak percakapan pesanan WhatsApp menjadi draf terstruktur.',
  },
  {
    icon: 'dash',
    title: 'Rekap Produksi Rapi',
    desc: 'Pantau porsi Takoyaki dan Okonomiyaki tanpa tercecer.',
  },
  {
    icon: 'receipt',
    title: 'Lacak Status Pelanggan',
    desc: 'Cek progres baca-saja via kode pesanan dan nomor WhatsApp.',
    to: '/lacak',
  },
];

export default function LandingPage() {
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
      footerNote="Aplikasi pencatatan pesanan UMKM Sumoyaki"
      mainClassName="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-11 space-y-10"
    >
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div className="lg:col-span-7 space-y-5">
          <p className="text-[12px] sm:text-[13px] font-bold uppercase tracking-[0.08em] text-[#8F241A]">
            Takoyaki &amp; Okonomiyaki · Sistem Pesanan UMKM
          </p>

          <h1 className="font-heading text-[32px] sm:text-[44px] lg:text-[50px] font-semibold leading-[1.12] tracking-tight text-[#2B1A10]">
            Pesanan Sumoyaki tercatat rapi, dari chat sampai selesai.
          </h1>

          <p className="text-[15px] sm:text-[17px] leading-relaxed text-[#6F5A4A] max-w-xl">
            Admin mencatat produk, ukuran box, topping, dan jadwal pesanan di satu tempat. Pelanggan cukup memasukkan kode pesanan dan nomor WhatsApp untuk melihat statusnya tanpa akun.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1.5">
            <Link
              to="/login"
              className="inline-flex items-center justify-center gap-2.5 min-h-[50px] px-6 py-3.5 rounded-xl bg-[#AE3024] text-white font-bold text-[15px] hover:bg-[#8F241A] active:translate-y-px transition-all shadow-sm"
            >
              <Icon name="lock" size={18} />
              <span>Login Admin</span>
            </Link>
            <Link
              to="/lacak"
              className="inline-flex items-center justify-center gap-2.5 min-h-[50px] px-6 py-3.5 rounded-xl bg-white border border-[#EADCCB] text-[#2B1A10] font-bold text-[15px] hover:bg-[#FFF6EC] hover:border-[#D8C5B0] active:translate-y-px transition-all shadow-2xs"
            >
              <Icon name="user" size={18} />
              <span>Masuk sebagai Pelanggan</span>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative overflow-hidden rounded-[26px] bg-[#AE3024] border border-[#8F241A] p-5 sm:p-6 text-white shadow-md">
            <div className="absolute inset-x-0 bottom-0 h-44 opacity-95">
              <SeigaihaPattern id="landing-hero-seigaiha" />
            </div>

            <div className="relative z-10 flex flex-col items-center">
              <div className="relative flex items-center justify-center w-full pt-1 pb-2">
                <div className="w-52 h-52 sm:w-60 sm:h-60 rounded-full bg-[#F9CB4B] border-[3px] border-[#FFF3D6] flex items-center justify-center shadow-sm">
                  <div className="w-44 h-44 sm:w-52 sm:h-52 rounded-full bg-[#FCE08B]" />
                </div>
                <SumoyakiFoodIllustration className="absolute w-[270px] sm:w-[320px] max-w-none drop-shadow-sm" />
              </div>

              <div className="w-full rounded-2xl bg-white text-[#2B1A10] border border-[#EADCCB] p-4 text-left space-y-2.5 shadow-lg -mt-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold tracking-wide text-[#6F5A4A]">
                    SMY-20261206-K3M9QX
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FFF1CC] text-[#7A4E00] text-[11px] font-bold">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#F4B63F]" aria-hidden="true" />
                    Diproses
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ProductGlyph productType="TAKOYAKI" size={32} />
                    <div className="min-w-0">
                      <p className="text-[13px] font-bold truncate">Takoyaki</p>
                      <p className="text-[11px] text-[#6F5A4A]">10 pcs × 2 box · 20 pcs</p>
                    </div>
                  </div>
                  <span
                    className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold shrink-0"
                    style={{ color: '#1E3A8A', backgroundColor: '#E8EEF7' }}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#1E3A8A]" aria-hidden="true" />
                    Octopus
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 pt-1 border-t border-[#F3E8DA]">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ProductGlyph productType="OKONOMIYAKI" size={32} />
                    <div className="min-w-0">
                      <p className="text-[13px] font-bold truncate">Okonomiyaki</p>
                      <p className="text-[11px] text-[#6F5A4A]">1 pcs × 1 box · 1 pcs</p>
                    </div>
                  </div>
                  <span
                    className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold shrink-0"
                    style={{ color: '#7A4E00', backgroundColor: '#FFF1CC' }}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#F4B63F]" aria-hidden="true" />
                    Keju
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Ringkasan fitur aplikasi" className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
        {FEATURE_ITEMS.map((item) => {
          const cardBody = (
            <div className="flex items-center gap-3.5 p-4 sm:p-5 rounded-2xl bg-white border border-[#EADCCB] shadow-2xs h-full hover:border-[#D8C5B0] hover:-translate-y-0.5 transition-all">
              <span className="w-11 h-11 rounded-xl bg-[#FFE9D9] text-[#AE3024] inline-flex items-center justify-center shrink-0">
                <Icon name={item.icon} size={22} />
              </span>
              <div className="min-w-0">
                <h2 className="font-heading text-[15px] font-semibold text-[#2B1A10]">
                  {item.title}
                </h2>
                <p className="text-[13px] text-[#6F5A4A] mt-0.5 leading-snug">{item.desc}</p>
              </div>
            </div>
          );

          return item.to ? (
            <Link key={item.title} to={item.to} className="block rounded-2xl">
              {cardBody}
            </Link>
          ) : (
            <div key={item.title}>{cardBody}</div>
          );
        })}
      </section>
    </PublicShell>
  );
}
