import React, { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Icon, LogoLockup } from '../icons/SumoyakiIcons';
import { useAuth } from '../../context/AuthContext';

export const ADMIN_NAV_ITEMS = [
  { to: '/admin/orders', label: 'Daftar Pesanan', shortLabel: 'Pesanan', icon: 'orders', available: true, end: true },
  { to: '/admin/orders/new', label: 'Catat Pesanan', shortLabel: 'Catat', icon: 'edit', available: true },
  { to: '/admin/dashboard', label: 'Dashboard', shortLabel: 'Dashboard', icon: 'dash', available: true },
  { to: '/admin/ai-extract', label: 'Input Cepat Chat AI', shortLabel: 'Input AI', icon: 'spark', available: true },
  { to: '/admin/analytics', label: 'Analisis', shortLabel: 'Analisis', icon: 'trend', available: true },
];

export default function AdminShell({ title, subtitle, children }) {
  const navigate = useNavigate();
  const { admin, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!isMobileMenuOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileMenuOpen]);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#FBF4EA] text-[#2B1A10] flex flex-col xl:flex-row">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5 focus:rounded-xl focus:bg-[#F9CB4B] focus:text-[#2B1A10] focus:font-bold focus:text-[13px] focus:shadow-md"
      >
        Lewati ke konten utama
      </a>

      {/* Desktop Sidebar */}
      <aside
        aria-label="Navigasi Admin"
        className="hidden xl:flex xl:w-[248px] xl:shrink-0 flex-col justify-between bg-[#AE3024] border-r border-[#8F241A] p-5"
      >
        <div className="space-y-6">
          <div className="pb-1">
            <LogoLockup size={38} textClass="text-[#F9CB4B] text-[20px]" />
          </div>

          <nav className="space-y-1.5">
            {ADMIN_NAV_ITEMS.map((item) =>
              item.available ? (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={Boolean(item.end)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 min-h-[44px] px-3.5 rounded-xl text-[14px] transition-colors focus-visible:outline-[#F9CB4B] ${
                      isActive
                        ? 'bg-[#8F241A] text-[#F9CB4B] font-bold border border-[#F9CB4B]'
                        : 'text-[#FFE9D9] font-semibold hover:bg-[#8F241A]/75 hover:text-[#F9CB4B]'
                    }`
                  }
                >
                  <Icon name={item.icon} size={20} />
                  <span>{item.label}</span>
                </NavLink>
              ) : (
                <div
                  key={item.to}
                  aria-disabled="true"
                  className="flex items-center justify-between gap-2 min-h-[44px] px-3.5 rounded-xl text-[13px] font-medium text-[#F9CB4B]/70 cursor-not-allowed"
                >
                  <span className="inline-flex items-center gap-3">
                    <Icon name={item.icon} size={19} />
                    <span>{item.label}</span>
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#8F241A] text-[#F9CB4B]/90">
                    Segera
                  </span>
                </div>
              )
            )}
          </nav>
        </div>

        <div className="rounded-2xl bg-[#8F241A] border border-[#F9CB4B]/75 p-4 space-y-2 text-[#F9CB4B]">
          <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#AE3024] border border-[#F9CB4B]">
            <Icon name="receipt" size={18} />
          </div>
          <p className="font-heading text-[14px] font-semibold">Aturan Operasional</p>
          <p className="text-[12px] font-medium text-[#FFE9D9] leading-relaxed">
            Takoyaki tersedia 5, 10, atau 15 pcs per box. Okonomiyaki selalu 1 pcs per box. Tanpa nominal harga.
          </p>
        </div>
      </aside>

      {/* Mobile Topbar */}
      <header className="xl:hidden relative z-20 shrink-0 w-full flex items-center justify-between gap-2 min-h-16 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2 px-3 sm:px-4 bg-[#AE3024] border-b border-[#8F241A]">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            aria-label="Buka menu navigasi"
            aria-expanded={isMobileMenuOpen}
            className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl bg-[#8F241A] border border-[#F9CB4B]/80 text-[#F9CB4B] hover:bg-[#7A1E15] transition-colors cursor-pointer shrink-0 focus-visible:outline-[#F9CB4B]"
          >
            <Icon name="menu" size={20} />
          </button>
          <LogoLockup size={30} textClass="text-[#F9CB4B] text-[17px] sm:text-[18px] truncate" />
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#8F241A] border border-[#F9CB4B]/80 pl-1.5 pr-2.5 py-1 text-[#F9CB4B] min-w-0">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#AE3024] border border-[#F9CB4B] text-[10px] font-bold shrink-0">
              AD
            </span>
            <span className="text-[12px] font-semibold truncate max-w-[140px]">
              {admin?.name || 'Admin Sumoyaki'}
            </span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            aria-label="Keluar Akun"
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl bg-[#8F241A] border border-[#F9CB4B] text-[#F9CB4B] text-[12px] font-bold hover:bg-[#7A1E15] disabled:opacity-60 transition-colors cursor-pointer shrink-0 focus-visible:outline-[#F9CB4B]"
          >
            <Icon name="logout" size={15} />
            <span>{isLoggingOut ? 'Keluar...' : 'Keluar'}</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-[calc(8rem+env(safe-area-inset-bottom))] xl:pb-0">
        {/* Desktop Header */}
        <header className="hidden xl:flex items-center justify-between h-[76px] px-7 bg-[#AE3024] border-b border-[#8F241A]">
          <div>
            <h1 className="font-heading text-[20px] font-semibold text-[#F9CB4B] leading-tight">{title}</h1>
            {subtitle && <p className="text-[13px] text-[#FFE9D9]">{subtitle}</p>}
          </div>
          <div className="flex items-center gap-3">
            <div className="inline-flex items-center gap-2.5 rounded-full bg-[#8F241A] border border-[#F9CB4B] pl-1.5 pr-3.5 py-1.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#AE3024] border border-[#F9CB4B] text-[12px] font-bold text-[#F9CB4B]">
                AD
              </span>
              <div className="text-left leading-tight">
                <p className="text-[13px] font-bold text-[#F9CB4B]">{admin?.name || 'Admin Sumoyaki'}</p>
                <p className="text-[11px] text-[#FFE9D9]">Pemilik Usaha</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#8F241A] border border-[#F9CB4B] text-[#F9CB4B] text-[13px] font-bold hover:bg-[#7A1E15] disabled:opacity-60 transition-colors cursor-pointer focus-visible:outline-[#F9CB4B]"
            >
              <Icon name="logout" size={16} />
              <span>{isLoggingOut ? 'Keluar...' : 'Keluar Akun'}</span>
            </button>
          </div>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 px-4 pt-5 pb-6 sm:p-6 xl:p-7 max-w-6xl w-full mx-auto focus:outline-none"
        >
          <div className="xl:hidden mb-4 space-y-1">
            <h1 className="font-heading text-[22px] font-semibold text-[#2B1A10] leading-tight break-words">
              {title}
            </h1>
            {subtitle && (
              <p className="text-[13px] text-[#6F5A4A] leading-snug break-words">{subtitle}</p>
            )}
          </div>
          {children}
        </main>
      </div>

      {/* Mobile Drawer Sidebar */}
      {isMobileMenuOpen && (
        <div className="xl:hidden fixed inset-0 z-40 flex" role="dialog" aria-modal="true" aria-label="Menu Navigasi Admin">
          <div
            className="fixed inset-0 bg-[#2B1A10]/55"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside
            aria-label="Drawer Navigasi Admin"
            className="relative z-10 flex w-[272px] max-w-[85vw] flex-col justify-between bg-[#AE3024] border-r border-[#8F241A] p-5 shadow-xl overflow-y-auto"
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-2 pb-1">
                <LogoLockup size={34} textClass="text-[#F9CB4B] text-[19px]" />
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  aria-label="Tutup menu navigasi"
                  className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-xl bg-[#8F241A] border border-[#F9CB4B]/80 text-[#F9CB4B] hover:bg-[#7A1E15] transition-colors cursor-pointer focus-visible:outline-[#F9CB4B]"
                >
                  <Icon name="x" size={18} />
                </button>
              </div>

              <div className="flex items-center gap-2.5 rounded-xl bg-[#8F241A]/85 border border-[#F9CB4B]/60 px-3 py-2 text-[#F9CB4B]">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#AE3024] border border-[#F9CB4B] text-[11px] font-bold shrink-0">
                  AD
                </span>
                <div className="min-w-0 leading-tight">
                  <p className="text-[13px] font-bold truncate">{admin?.name || 'Admin Sumoyaki'}</p>
                  <p className="text-[11px] text-[#FFE9D9]">Pemilik Usaha</p>
                </div>
              </div>

              <nav className="space-y-1.5">
                {ADMIN_NAV_ITEMS.map((item) => (
                  <NavLink
                    key={`drawer-${item.to}`}
                    to={item.to}
                    end={Boolean(item.end)}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 min-h-[44px] px-3.5 rounded-xl text-[14px] transition-colors focus-visible:outline-[#F9CB4B] ${
                        isActive
                          ? 'bg-[#8F241A] text-[#F9CB4B] font-bold border border-[#F9CB4B]'
                          : 'text-[#FFE9D9] font-semibold hover:bg-[#8F241A]/75 hover:text-[#F9CB4B]'
                      }`
                    }
                  >
                    <Icon name={item.icon} size={20} />
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </nav>
            </div>

            <div className="mt-6 rounded-2xl bg-[#8F241A] border border-[#F9CB4B]/75 p-4 space-y-2 text-[#F9CB4B]">
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#AE3024] border border-[#F9CB4B]">
                <Icon name="receipt" size={18} />
              </div>
              <p className="font-heading text-[14px] font-semibold">Aturan Operasional</p>
              <p className="text-[12px] font-medium text-[#FFE9D9] leading-relaxed">
                Takoyaki tersedia 5, 10, atau 15 pcs per box. Okonomiyaki selalu 1 pcs per box. Tanpa nominal harga.
              </p>
            </div>
          </aside>
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navigasi Bawah Mobile"
        className="xl:hidden fixed bottom-0 inset-x-0 min-h-[70px] bg-[#AE3024] border-t border-[#8F241A] px-1.5 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] flex items-center justify-between gap-1 z-30"
      >
        {ADMIN_NAV_ITEMS.map((item) => (
          <NavLink
            key={`mobile-${item.to}`}
            to={item.to}
            end={Boolean(item.end)}
            className={({ isActive }) =>
              `flex-1 min-w-0 flex flex-col items-center justify-center gap-1 min-h-[50px] px-1 rounded-xl transition-colors focus-visible:outline-[#F9CB4B] ${
                isActive ? 'text-[#F9CB4B] font-bold' : 'text-[#FFE9D9] font-semibold'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={`inline-flex items-center justify-center w-11 h-6 rounded-full transition-colors ${
                    isActive ? 'bg-[#8F241A] border border-[#F9CB4B]' : ''
                  }`}
                >
                  <Icon name={item.icon} size={18} strokeWidth={isActive ? 2.1 : 1.8} />
                </span>
                <span className="text-[11px] leading-none truncate max-w-full">
                  {item.shortLabel || item.label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
