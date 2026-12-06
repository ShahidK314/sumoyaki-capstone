import React from 'react';
import { Link } from 'react-router-dom';
import { LogoLockup, Icon, ProductGlyph } from '../components/icons/SumoyakiIcons';

const FEATURE_ITEMS = [
  {
    icon: 'spark',
    title: 'Input Cepat Chat AI',
    desc: 'Ekstrak pesanan dari chat WhatsApp secara terstruktur.',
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
    <div className="min-h-screen bg-[#FBF4EA] text-[#2B1A10] flex flex-col">
      <header className="bg-[#AE3024] text-white border-b border-[#8F241A]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 h-16 sm:h-20 flex items-center justify-between gap-3">
          <Link to="/" className="inline-flex items-center rounded-lg focus-visible:outline-[#F9CB4B]">
            <LogoLockup size={36} />
          </Link>
          <Link
            to="/lacak"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#8F241A] border border-[#F9CB4B] text-[#F9CB4B] text-[13px] font-bold hover:bg-[#7A1E15] transition-colors"
          >
            <Icon name="receipt" size={16} />
            <span>Lacak Pesanan</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-12 space-y-10">
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-[#FFE9D9] text-[#8F241A] text-[12px] sm:text-[13px] font-bold">
              Takoyaki &amp; Okonomiyaki
            </span>

            <h1 className="font-heading text-[32px] sm:text-[44px] lg:text-[48px] font-semibold leading-[1.12] tracking-tight text-[#2B1A10]">
              Pesanan Sumoyaki tercatat rapi, dari chat sampai selesai.
            </h1>

            <p className="text-[15px] sm:text-[17px] leading-relaxed text-[#6F5A4A] max-w-2xl">
              Admin mencatat produk, topping, dan jadwal pesanan di satu tempat. Pelanggan cukup memasukkan kode pesanan dan nomor WhatsApp untuk melihat statusnya tanpa perlu akun.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <Link
                to="/lacak"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#AE3024] text-white font-bold text-[15px] hover:bg-[#8F241A] transition-colors shadow-sm"
              >
                <Icon name="user" size={18} />
                <span>Masuk sebagai Pelanggan</span>
              </Link>
              <Link
                to="/admin/orders"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white border border-[#EADCCB] text-[#2B1A10] font-bold text-[15px] hover:bg-[#FFF6EC] transition-colors"
              >
                <Icon name="lock" size={18} />
                <span>Login Admin</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-[24px] bg-[#AE3024] border border-[#8F241A] p-6 sm:p-7 text-white shadow-sm">
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-[#F9CB4B] border-4 border-[#FFF3D6] flex items-center justify-center shadow-inner">
                  <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-full bg-[#FCE08B] flex items-center justify-center gap-2">
                    <ProductGlyph productType="TAKOYAKI" size={52} />
                    <ProductGlyph productType="OKONOMIYAKI" size={52} />
                  </div>
                </div>

                <div className="w-full rounded-2xl bg-white text-[#2B1A10] border border-[#EADCCB] p-4 text-left space-y-3 shadow-md">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold tracking-wide text-[#6F5A4A]">
                      CONTOH PELACAKAN
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#FFF1CC] text-[#7A4E00] text-[11px] font-bold">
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
                      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold shrink-0"
                      style={{ color: '#1E3A8A', backgroundColor: '#E8EEF7' }}
                    >
                      Octopus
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
              <div className="flex items-center gap-3.5 p-4 sm:p-5 rounded-2xl bg-white border border-[#EADCCB] h-full hover:border-[#D9C6B0] transition-colors">
                <span className="w-11 h-11 rounded-xl bg-[#FFE9D9] text-[#AE3024] inline-flex items-center justify-center shrink-0">
                  <Icon name={item.icon} size={22} />
                </span>
                <div className="min-w-0">
                  <h2 className="font-heading text-[15px] font-semibold text-[#2B1A10]">
                    {item.title}
                  </h2>
                  <p className="text-[13px] text-[#6F5A4A] mt-0.5">{item.desc}</p>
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
      </main>

      <footer className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-10 py-6 border-t border-[#EADCCB]/70">
        <p className="text-[12px] text-[#6F5A4A]">
          Aplikasi pencatatan pesanan UMKM Sumoyaki
        </p>
      </footer>
    </div>
  );
}
