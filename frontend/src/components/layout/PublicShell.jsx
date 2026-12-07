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
      <header className="bg-[#AE3024] text-white border-b border-[#8F241A]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 h-16 sm:h-20 flex items-center justify-between gap-3">
          <Link
            to="/"
            aria-label="Beranda Sumoyaki"
            className="inline-flex items-center rounded-lg focus-visible:outline-[#F9CB4B]"
          >
            <LogoLockup size={36} />
          </Link>
          {headerAction}
        </div>
      </header>

      <main className={mainClassName}>{children}</main>

      <footer className="border-t border-[#EADCCB] bg-[#FFF6EC]/80 py-4 px-4 sm:px-6 lg:px-10">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left text-[12px] text-[#6F5A4A]">
          <p>{footerNote}</p>
          <p className="text-[#85705F]">Takoyaki 5 / 10 / 15 pcs · Okonomiyaki 1 pcs</p>
        </div>
      </footer>
    </div>
  );
}
