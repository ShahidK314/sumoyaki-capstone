import React from 'react';
import { Link } from 'react-router-dom';
import { LogoLockup } from '../icons/SumoyakiIcons';

export default function PublicShell({
  headerAction = null,
  footerNote = 'Sumoyaki · Pencatatan & Pelacakan Pesanan Takoyaki dan Okonomiyaki',
  mainClassName = 'flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-12',
  children,
}) {
  return (
    <div className="min-h-screen overflow-x-hidden bg-[#FBF4EA] text-[#2B1A10] flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5 focus:rounded-xl focus:bg-[#F9CB4B] focus:text-[#2B1A10] focus:font-bold focus:text-[13px] focus:shadow-md"
      >
        Lewati ke konten utama
      </a>

      <header className="bg-[#AE3024] text-white border-b border-[#8F241A]">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-10 h-16 sm:h-[76px] flex items-center justify-between gap-2 sm:gap-3">
          <Link
            to="/"
            aria-label="Beranda Sumoyaki"
            className="inline-flex items-center min-h-[44px] shrink-0 rounded-xl focus-visible:outline-[#F9CB4B]"
          >
            <LogoLockup
              size={38}
              iconClass="w-8 h-8 sm:w-[38px] sm:h-[38px]"
              textClass="text-[#F9CB4B] text-[18px] sm:text-[21px]"
            />
          </Link>
          {headerAction && (
            <div className="min-w-0 flex items-center justify-end">{headerAction}</div>
          )}
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className={`${mainClassName} focus:outline-none`}>
        {children}
      </main>

      <footer className="border-t border-[#EADCCB] bg-[#FFF6EC] pt-4 pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:py-4 px-4 sm:px-6 lg:px-10">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left text-[12px] font-semibold text-[#6F5A4A]">
          <p>{footerNote}</p>
          <p className="text-[#6F5A4A]">Takoyaki 5 / 10 / 15 pcs · Okonomiyaki 1 pcs</p>
        </div>
      </footer>
    </div>
  );
}
