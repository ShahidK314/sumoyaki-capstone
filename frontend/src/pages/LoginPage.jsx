import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import PublicShell from '../components/layout/PublicShell';
import {
  Icon,
  SeigaihaPattern,
  SumoyakiFoodIllustration,
} from '../components/icons/SumoyakiIcons';
import { loginAdmin } from '../api/authApi';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateLoginFields({ email, password }) {
  const errors = {};
  const trimmedEmail = String(email || '').trim();

  if (!trimmedEmail) {
    errors.email = 'Email Admin wajib diisi.';
  } else if (!EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = 'Format email tidak valid. Contoh: admin@sumoyaki.id.';
  }

  if (!password) {
    errors.password = 'Kata sandi wajib diisi.';
  } else if (password.length < 6) {
    errors.password = 'Kata sandi minimal 6 karakter.';
  }

  return errors;
}

function mapLoginErrorMessage(error) {
  const normalized = error?.normalized;
  const status = normalized?.status ?? error?.response?.status ?? null;
  const code = normalized?.code ?? error?.response?.data?.error?.code ?? '';

  if (status === 401 || code === 'INVALID_CREDENTIALS') {
    return 'Email atau kata sandi tidak sesuai. Silakan periksa kembali dan coba lagi.';
  }
  if (status === 429 || code === 'RATE_LIMITED') {
    return 'Terlalu banyak percobaan login gagal. Silakan tunggu beberapa menit sebelum mencoba lagi.';
  }
  if (status === 400 || status === 422 || code === 'VALIDATION_ERROR' || code === 'BAD_REQUEST') {
    return 'Data login belum valid. Pastikan email dan kata sandi terisi dengan benar.';
  }
  if (status === 504 || code === 'REQUEST_TIMEOUT') {
    return 'Waktu tunggu permintaan habis. Silakan periksa koneksi Anda dan coba lagi.';
  }
  if (code === 'NETWORK_ERROR') {
    return 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda lalu coba lagi.';
  }
  if (status >= 500) {
    return 'Server sedang mengalami gangguan sementara. Silakan coba beberapa saat lagi.';
  }
  return 'Tidak dapat memproses login saat ini. Silakan coba beberapa saat lagi.';
}

export default function LoginPage({ onLogin = null, onLoginSuccess = null }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const rawFrom = location.state?.from;
  const redirectTarget =
    typeof rawFrom === 'string' && rawFrom.startsWith('/admin') && !rawFrom.startsWith('//')
      ? rawFrom
      : '/admin/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const errors = validateLoginFields({ email, password });
    setFieldErrors(errors);
    setSubmitError('');

    if (Object.keys(errors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      const submitFn = typeof onLogin === 'function' ? onLogin : loginAdmin;
      const admin = await submitFn({ email: email.trim(), password });
      if (typeof onLoginSuccess === 'function') {
        onLoginSuccess(admin);
      }
      navigate(redirectTarget, { replace: true });
    } catch (error) {
      setSubmitError(mapLoginErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PublicShell
      headerAction={
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 sm:gap-2 max-w-full min-h-[44px] px-2.5 sm:px-3.5 py-2 rounded-xl bg-[#8F241A] border border-[#F9CB4B] text-[#F9CB4B] text-[12px] sm:text-[13px] font-bold whitespace-nowrap hover:bg-[#7A1E15] transition-colors focus-visible:outline-[#F9CB4B]"
        >
          <Icon name="home" size={15} />
          <span>Beranda</span>
        </Link>
      }
      mainClassName="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12 sm:py-11 flex items-center justify-center"
    >
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 rounded-[24px] bg-white border border-[#EADCCB] shadow-md overflow-hidden">
        {/* Left Culinary Brand Panel (Desktop) */}
        <div className="hidden lg:flex lg:col-span-5 relative flex-col justify-between bg-[#AE3024] text-white p-8 overflow-hidden border-r border-[#8F241A]">
          <div className="absolute inset-0 opacity-95">
            <SeigaihaPattern id="login-brand-seigaiha" />
          </div>

          <div className="relative z-10 flex flex-col items-center pt-4">
            <div className="relative flex items-center justify-center">
              <div className="w-52 h-52 rounded-full bg-[#8F241A] border-[3px] border-[#F9CB4B] flex items-center justify-center">
                <div className="w-44 h-44 rounded-full bg-[#F9CB4B]/15 border border-[#F9CB4B]/45" />
              </div>
              <SumoyakiFoodIllustration className="absolute w-[256px] max-w-none drop-shadow-sm" />
            </div>
          </div>

          <div className="relative z-10 space-y-3 pt-6">
            <div className="flex flex-wrap gap-1.5">
              {['Ekstraksi Chat AI', 'Kontrol Status', 'Rekap Permintaan'].map((pill) => (
                <span
                  key={pill}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#8F241A] border border-[#F9CB4B] text-[#F9CB4B] text-[11px] font-bold"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#F9CB4B]" aria-hidden="true" />
                  {pill}
                </span>
              ))}
            </div>
            <h2 className="font-heading text-[24px] font-semibold leading-snug text-white">
              Kelola pesanan tanpa tercecer di chat.
            </h2>
            <p className="text-[13px] text-[#FFE9D9] leading-relaxed">
              Masuk untuk mencatat pesanan, memantau status pengerjaan, dan melihat rekap permintaan Takoyaki serta Okonomiyaki.
            </p>
          </div>
        </div>

        {/* Right Login Form Panel */}
        <section
          aria-labelledby="login-admin-heading"
          className="lg:col-span-7 p-6 sm:p-8 lg:p-10 space-y-6 flex flex-col justify-center"
        >
          <div className="space-y-1.5">
            <p className="text-[12px] font-bold uppercase tracking-[0.07em] text-[#8F241A]">
              Area Pemilik Usaha
            </p>
            <h1
              id="login-admin-heading"
              className="font-heading text-[24px] sm:text-[28px] font-semibold text-[#2B1A10]"
            >
              Login Admin Sumoyaki
            </h1>
            <p className="text-[14px] text-[#6F5A4A] leading-relaxed">
              Masuk dengan akun Admin untuk mengelola pesanan, input cepat chat AI, dan dashboard analisis.
            </p>
          </div>

          {!submitError && location.state?.from && (
            <div
              role="status"
              className="rounded-xl bg-[#FFF6EC] border border-[#EADCCB] px-4 py-3 text-[13px] text-[#6F5A4A] flex items-start gap-2.5"
            >
              <Icon name="lock" size={18} className="shrink-0 mt-0.5 text-[#8F241A]" />
              <span>Silakan login sebagai Admin untuk mengakses halaman tersebut.</span>
            </div>
          )}

          {submitError && (
            <div
              role="alert"
              className="rounded-xl bg-[#FDE7E4] border border-[#E7B4AE] px-4 py-3 text-[13px] font-semibold text-[#B42318] flex items-start gap-2.5"
            >
              <Icon name="alert" size={18} className="shrink-0 mt-0.5" />
              <span>{submitError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="admin-email" className="block text-[13px] font-bold text-[#2B1A10]">
                Email Admin
              </label>
              <div className="relative flex items-center">
                <span
                  className={`pointer-events-none absolute left-3.5 ${
                    fieldErrors.email ? 'text-[#B42318]' : 'text-[#6F5A4A]'
                  }`}
                >
                  <Icon name="user" size={18} />
                </span>
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) {
                      setFieldErrors((prev) => ({ ...prev, email: '' }));
                    }
                  }}
                  onBlur={() => setEmail((prev) => prev.trim())}
                  placeholder="admin@sumoyaki.id"
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? 'admin-email-error' : undefined}
                  className={`w-full min-h-[46px] pl-10 pr-3.5 py-2.5 rounded-xl border bg-white text-[14px] text-[#2B1A10] placeholder:text-[#756050] transition-colors ${
                    fieldErrors.email
                      ? 'border-[1.5px] border-[#B42318]'
                      : 'border-[#EADCCB] focus:border-[#AE3024]'
                  }`}
                />
              </div>
              {fieldErrors.email && (
                <p id="admin-email-error" role="alert" className="text-[12px] font-semibold text-[#B42318]">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="admin-password" className="block text-[13px] font-bold text-[#2B1A10]">
                Kata Sandi
              </label>
              <div className="relative flex items-center">
                <span
                  className={`pointer-events-none absolute left-3.5 ${
                    fieldErrors.password ? 'text-[#B42318]' : 'text-[#6F5A4A]'
                  }`}
                >
                  <Icon name="lock" size={18} />
                </span>
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((prev) => ({ ...prev, password: '' }));
                    }
                  }}
                  placeholder="Masukkan kata sandi"
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={fieldErrors.password ? 'admin-password-error' : undefined}
                  className={`w-full min-h-[46px] pl-10 pr-24 py-2.5 rounded-xl border bg-white text-[14px] text-[#2B1A10] placeholder:text-[#756050] transition-colors ${
                    fieldErrors.password
                      ? 'border-[1.5px] border-[#B42318]'
                      : 'border-[#EADCCB] focus:border-[#AE3024]'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  aria-pressed={showPassword}
                  className="absolute right-1.5 inline-flex items-center gap-1 min-h-[38px] px-2.5 rounded-lg text-[12px] font-bold text-[#6F5A4A] hover:bg-[#EFE8DF] hover:text-[#2B1A10] transition-colors cursor-pointer"
                >
                  <Icon name="eye" size={15} />
                  <span>{showPassword ? 'Tutup' : 'Lihat'}</span>
                </button>
              </div>
              {fieldErrors.password && (
                <p id="admin-password-error" role="alert" className="text-[12px] font-semibold text-[#B42318]">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#AE3024] text-white font-bold text-[15px] hover:bg-[#8F241A] disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer inline-flex items-center justify-center gap-2 shadow-2xs"
            >
              <Icon name="lock" size={18} />
              <span>{isSubmitting ? 'Memverifikasi...' : 'Masuk ke Area Admin'}</span>
            </button>
          </form>

          <div className="pt-4 border-t border-[#EADCCB] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <p className="text-[13px] text-[#6F5A4A]">
              Bukan Admin? Cek status pesanan Anda tanpa akun.
            </p>
            <Link
              to="/lacak"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#FFF6EC] border border-[#EADCCB] text-[#2B1A10] text-[13px] font-bold hover:bg-[#FFE9D9] hover:border-[#D8C5B0] transition-colors shrink-0"
            >
              <Icon name="user" size={16} />
              <span>Masuk sebagai Pelanggan</span>
            </Link>
          </div>
        </section>
      </div>
    </PublicShell>
  );
}
