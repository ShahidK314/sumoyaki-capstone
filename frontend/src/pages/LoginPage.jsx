import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import PublicShell from '../components/layout/PublicShell';
import { Icon } from '../components/icons/SumoyakiIcons';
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
          className="inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#8F241A] border border-[#F9CB4B] text-[#F9CB4B] text-[13px] font-bold hover:bg-[#7A1E15] transition-colors focus-visible:outline-[#F9CB4B]"
        >
          <Icon name="home" size={16} />
          <span>Beranda</span>
        </Link>
      }
      mainClassName="flex-1 max-w-xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 flex items-center justify-center"
    >
      <section
        aria-labelledby="login-admin-heading"
        className="w-full rounded-2xl bg-white border border-[#EADCCB] p-6 sm:p-8 shadow-sm space-y-6"
      >
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFE9D9] text-[#8F241A] text-[12px] font-bold">
            <Icon name="lock" size={14} />
            <span>Area Pemilik Usaha</span>
          </span>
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
            className="rounded-xl bg-[#FDE7E4] border border-[#E7B4AE] px-4 py-3 text-[13px] text-[#B42318] flex items-start gap-2.5"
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
            <input
              id="admin-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) {
                  setFieldErrors((prev) => ({ ...prev, email: '' }));
                }
              }}
              placeholder="admin@sumoyaki.id"
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'admin-email-error' : undefined}
              className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border bg-[#FFFDF9] text-[14px] text-[#2B1A10] placeholder:text-[#756050] transition-colors ${
                fieldErrors.email ? 'border-[#B42318]' : 'border-[#EADCCB] focus:border-[#AE3024]'
              }`}
            />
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
                className={`w-full min-h-[46px] pl-3.5 pr-20 py-2.5 rounded-xl border bg-[#FFFDF9] text-[14px] text-[#2B1A10] placeholder:text-[#756050] transition-colors ${
                  fieldErrors.password ? 'border-[#B42318]' : 'border-[#EADCCB] focus:border-[#AE3024]'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                aria-pressed={showPassword}
                className="absolute right-1.5 min-h-[40px] px-3 rounded-lg text-[12px] font-bold text-[#6F5A4A] hover:bg-[#EFE8DF] transition-colors cursor-pointer"
              >
                {showPassword ? 'Tutup' : 'Lihat'}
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
            className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#AE3024] text-white font-bold text-[15px] hover:bg-[#8F241A] disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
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
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#FFF6EC] border border-[#EADCCB] text-[#2B1A10] text-[13px] font-bold hover:bg-[#FFE9D9] hover:border-[#D9C6B0] transition-colors shrink-0"
          >
            <Icon name="user" size={16} />
            <span>Masuk sebagai Pelanggan</span>
          </Link>
        </div>
      </section>
    </PublicShell>
  );
}
