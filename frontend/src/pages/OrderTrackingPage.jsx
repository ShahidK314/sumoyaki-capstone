import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { LogoLockup, Icon, ProductGlyph } from '../components/icons/SumoyakiIcons';
import {
  ORDER_STATUS,
  PAYMENT_STATUS,
  PRODUCTS,
  TOPPING_OPTIONS,
  computeOrderTotals,
  computeQtyPcs,
} from '../constants/orderDomain';
import { formatDateDisplayId } from '../utils/dateUtils';
import { validateCustomerWhatsapp } from '../utils/whatsappUtils';
import { verifyMockOrderTracking } from '../utils/mockOrderService';
import apiClient from '../api/apiClient';

const DEFAULT_USE_API = import.meta.env.MODE !== 'test';

const GENERIC_VERIFY_ERROR =
  'Kode pesanan atau nomor WhatsApp tidak cocok. Periksa kembali data Anda dan coba lagi.';
const GENERIC_RATE_LIMIT_ERROR =
  'Terlalu banyak percobaan verifikasi gagal. Silakan tunggu beberapa menit sebelum mencoba lagi.';

export default function OrderTrackingPage({ onVerifyTracking = null }) {
  const [orderCode, setOrderCode] = useState('');
  const [customerWhatsapp, setCustomerWhatsapp] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [verifyError, setVerifyError] = useState('');
  const [isChecking, setIsChecking] = useState(false);
  const [trackedOrder, setTrackedOrder] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isChecking) return;

    const trimmedCode = orderCode.trim().toUpperCase();
    const nextErrors = {};

    if (!trimmedCode) {
      nextErrors.order_code = 'Kode pesanan wajib diisi.';
    }

    const waError = validateCustomerWhatsapp(customerWhatsapp);
    if (waError) {
      nextErrors.customer_whatsapp = waError;
    }

    setFieldErrors(nextErrors);
    setVerifyError('');

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsChecking(true);
    setTrackedOrder(null);
    try {
      let result;
      if (onVerifyTracking) {
        result = await onVerifyTracking({
          order_code: trimmedCode,
          customer_whatsapp: customerWhatsapp.trim(),
        });
      } else if (DEFAULT_USE_API) {
        const response = await apiClient.post('/public/order-tracking', {
          order_code: trimmedCode,
          customer_whatsapp: customerWhatsapp.trim(),
        });
        result = {
          ok: Boolean(response?.data?.data),
          order: response?.data?.data || null,
        };
      } else {
        result = verifyMockOrderTracking(trimmedCode, customerWhatsapp);
      }

      if (!result?.ok || !result?.order) {
        setTrackedOrder(null);
        const isRateLimited =
          result?.status === 429 || result?.code === 'RATE_LIMITED';
        setVerifyError(
          isRateLimited ? GENERIC_RATE_LIMIT_ERROR : GENERIC_VERIFY_ERROR
        );
        return;
      }

      setTrackedOrder(result.order);
    } catch (err) {
      setTrackedOrder(null);
      const status = err?.response?.status || 0;
      setVerifyError(
        status === 429 ? GENERIC_RATE_LIMIT_ERROR : GENERIC_VERIFY_ERROR
      );
    } finally {
      setIsChecking(false);
    }
  };

  const handleReset = () => {
    setOrderCode('');
    setCustomerWhatsapp('');
    setFieldErrors({});
    setVerifyError('');
    setTrackedOrder(null);
  };

  const statusMeta = trackedOrder ? ORDER_STATUS[trackedOrder.status] : null;
  const paymentMeta = trackedOrder ? PAYMENT_STATUS[trackedOrder.payment_status] : null;
  const { totalBoxes, totalPcs } = computeOrderTotals(trackedOrder?.items);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#FBF4EA] text-[#2B1A10] flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5 focus:rounded-xl focus:bg-[#F9CB4B] focus:text-[#2B1A10] focus:font-bold focus:text-[13px] focus:shadow-md"
      >
        Lewati ke konten utama
      </a>

      {/* Public Customer Header */}
      <header className="bg-[#AE3024] text-white border-b border-[#8F241A]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link
            to="/"
            aria-label="Beranda Sumoyaki"
            className="inline-flex items-center min-h-[44px] rounded-xl focus-visible:outline-[#F9CB4B]"
          >
            <LogoLockup />
          </Link>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8F241A] text-[#F9CB4B] text-[12px] font-bold shrink-0">
            <Icon name="search" size={14} />
            Mode Pelanggan
          </span>
        </div>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6 focus:outline-none"
      >
        <div className="space-y-1.5">
          <h1 className="font-heading text-[26px] sm:text-[30px] font-bold text-[#2B1A10] tracking-tight">
            Lacak Status Pesanan Sumoyaki
          </h1>
          <p className="text-[14px] text-[#6F5A4A]">
            Masukkan kode pesanan dan nomor WhatsApp yang Anda gunakan saat memesan untuk melihat rincian dan status terkini tanpa perlu login.
          </p>
        </div>

        {/* Verification Form */}
        <section
          aria-label="Verifikasi Pelacakan Pesanan"
          className="bg-white rounded-2xl border border-[#EADCCB] p-5 sm:p-6 shadow-xs space-y-5"
        >
          <form
            onSubmit={handleSubmit}
            aria-label="Form Verifikasi Pelacakan Pesanan"
            noValidate
            className="space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="tracking-order-code"
                  className="block text-[13px] font-bold text-[#2B1A10]"
                >
                  Kode Pesanan
                </label>
                <input
                  id="tracking-order-code"
                  type="text"
                  value={orderCode}
                  onChange={(e) => {
                    setOrderCode(e.target.value);
                    if (fieldErrors.order_code) {
                      setFieldErrors((prev) => ({ ...prev, order_code: '' }));
                    }
                  }}
                  placeholder="Contoh: SMY-20261206-K3M9QX"
                  aria-invalid={Boolean(fieldErrors.order_code)}
                  aria-describedby={fieldErrors.order_code ? 'tracking-order-code-error' : undefined}
                  className={`w-full min-h-[46px] rounded-xl border bg-white px-3.5 text-[14px] font-mono text-[#2B1A10] placeholder:font-sans placeholder:text-[#756050] focus-visible:outline-none focus-visible:ring-2 ${
                    fieldErrors.order_code
                      ? 'border-[#B42318] focus-visible:ring-[#B42318]/25 focus-visible:border-[#B42318]'
                      : 'border-[#EADCCB] focus-visible:ring-[#AE3024]/30 focus-visible:border-[#AE3024]'
                  }`}
                />
                {fieldErrors.order_code && (
                  <p
                    id="tracking-order-code-error"
                    role="alert"
                    className="text-[12px] font-semibold text-[#B42318]"
                  >
                    {fieldErrors.order_code}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="tracking-whatsapp"
                  className="block text-[13px] font-bold text-[#2B1A10]"
                >
                  Nomor WhatsApp
                </label>
                <input
                  id="tracking-whatsapp"
                  type="tel"
                  value={customerWhatsapp}
                  onChange={(e) => {
                    setCustomerWhatsapp(e.target.value);
                    if (fieldErrors.customer_whatsapp) {
                      setFieldErrors((prev) => ({ ...prev, customer_whatsapp: '' }));
                    }
                  }}
                  placeholder="Contoh: 0812-0000-1201"
                  aria-invalid={Boolean(fieldErrors.customer_whatsapp)}
                  aria-describedby={
                    fieldErrors.customer_whatsapp ? 'tracking-whatsapp-error' : undefined
                  }
                  className={`w-full min-h-[46px] rounded-xl border bg-white px-3.5 text-[14px] text-[#2B1A10] placeholder:text-[#756050] focus-visible:outline-none focus-visible:ring-2 ${
                    fieldErrors.customer_whatsapp
                      ? 'border-[#B42318] focus-visible:ring-[#B42318]/25 focus-visible:border-[#B42318]'
                      : 'border-[#EADCCB] focus-visible:ring-[#AE3024]/30 focus-visible:border-[#AE3024]'
                  }`}
                />
                {fieldErrors.customer_whatsapp && (
                  <p
                    id="tracking-whatsapp-error"
                    role="alert"
                    className="text-[12px] font-semibold text-[#B42318]"
                  >
                    {fieldErrors.customer_whatsapp}
                  </p>
                )}
              </div>
            </div>

            {verifyError && (
              <div
                role="alert"
                data-testid="tracking-verify-error"
                className="rounded-xl bg-[#FDE7E4] border border-[#F5B7B1] p-3.5 flex items-start gap-2.5 text-[13px] font-semibold text-[#8A1C13]"
              >
                <Icon name="alert" size={18} className="shrink-0 mt-0.5" />
                <span>{verifyError}</span>
              </div>
            )}

            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-1">
              <p className="text-[12px] text-[#6F5A4A]">
                Contoh data tiruan: <span className="font-mono font-semibold">SMY-20261206-K3M9QX</span> ·{' '}
                <span className="font-mono font-semibold">081200001201</span>
              </p>
              <button
                type="submit"
                disabled={isChecking}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[46px] px-6 rounded-xl bg-[#AE3024] hover:bg-[#8F241A] disabled:bg-[#C97B72] disabled:cursor-not-allowed text-white font-bold text-[14px] transition-colors cursor-pointer"
              >
                <Icon name="search" size={17} />
                {isChecking ? 'Memeriksa...' : 'Lacak Pesanan'}
              </button>
            </div>
          </form>
        </section>

        {/* Read-only Order Result */}
        {trackedOrder && (
          <section
            aria-label="Detail Pesanan Terverifikasi"
            data-testid="tracking-order-result"
            className="bg-white rounded-2xl border border-[#EADCCB] p-5 sm:p-6 shadow-xs space-y-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#EADCCB]">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#6F5A4A]">
                  Kode Pesanan
                </p>
                <h2 className="font-heading text-[22px] font-bold text-[#2B1A10] tracking-wide break-all sm:break-normal">
                  {trackedOrder.order_code}
                </h2>
                <p className="text-[13px] text-[#6F5A4A] mt-0.5 break-words">
                  Pemesan: <strong className="text-[#2B1A10]">{trackedOrder.customer_name}</strong>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {statusMeta && (
                  <div className="flex flex-col items-start gap-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#6F5A4A]">
                      Status Pesanan
                    </span>
                    <span
                      data-testid="tracking-order-status"
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-bold"
                      style={{ backgroundColor: statusMeta.bgColor, color: statusMeta.textColor }}
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: statusMeta.dotColor }}
                        aria-hidden="true"
                      />
                      {statusMeta.label}
                    </span>
                  </div>
                )}
                {paymentMeta && (
                  <div className="flex flex-col items-start gap-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#6F5A4A]">
                      Status Pembayaran
                    </span>
                    <span
                      data-testid="tracking-payment-status"
                      className="inline-flex items-center px-3 py-1 rounded-full text-[12px] font-bold"
                      style={{ backgroundColor: paymentMeta.bgColor, color: paymentMeta.textColor }}
                    >
                      {paymentMeta.label}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#FBF4EA] border border-[#E6D5C3] p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#6F5A4A]">
                  Jadwal Pemenuhan
                </p>
                <p className="mt-1 text-[14px] font-bold text-[#2B1A10] inline-flex items-center gap-1.5">
                  <Icon name="cal" size={15} />
                  {formatDateDisplayId(trackedOrder.fulfillment_date) || trackedOrder.fulfillment_date}
                </p>
              </div>

              <div className="rounded-xl bg-[#FBF4EA] border border-[#EADCCB] p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#6F5A4A]">
                  Ringkasan Jumlah
                </p>
                <p className="mt-1 text-[14px] font-bold text-[#2B1A10] tabular-nums">
                  {(trackedOrder.items || []).length} baris · {totalBoxes} box · {totalPcs} pcs
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-[12px] font-bold uppercase tracking-wider text-[#6F5A4A]">
                Rincian Item Pesanan
              </h3>
              <div className="space-y-2.5">
                {(trackedOrder.items || []).map((item, idx) => {
                  const productMeta = PRODUCTS[item.product_type];
                  const toppingMeta = TOPPING_OPTIONS[item.topping_option];
                  const qtyPcs = computeQtyPcs(item.box_quantity, item.pieces_per_box);

                  return (
                    <div
                      key={item.id || `${item.product_type}-${idx}`}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E6D5C3] bg-white p-3.5"
                    >
                      <div className="flex items-center gap-3">
                        <ProductGlyph productType={item.product_type} size={38} />
                        <div>
                          <p className="text-[14px] font-bold text-[#2B1A10]">
                            {productMeta?.label || item.product_type} · {item.pieces_per_box} pcs ×{' '}
                            {item.box_quantity} box
                          </p>
                          <p className="text-[12px] text-[#6F5A4A]">{qtyPcs} pcs</p>
                        </div>
                      </div>

                      {toppingMeta && (
                        <span
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-bold"
                          style={{
                            backgroundColor: toppingMeta.bgColor,
                            color: toppingMeta.textColor,
                          }}
                        >
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: toppingMeta.dotColor }}
                            aria-hidden="true"
                          />
                          {toppingMeta.label}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {trackedOrder.notes && (
              <div className="rounded-xl bg-[#FBF4EA] border border-[#E6D5C3] p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#6F5A4A]">
                  Catatan Pesanan
                </p>
                <p className="mt-1 text-[13px] text-[#2B1A10]">{trackedOrder.notes}</p>
              </div>
            )}

            <div
              aria-label="Perkembangan Pesanan"
              data-testid="tracking-order-progress"
              className="rounded-xl bg-[#FBF4EA] border border-[#E6D5C3] p-4 space-y-2.5"
            >
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#6F5A4A]">
                Perkembangan Pesanan
              </p>
              <ol className="space-y-2 text-[13px]">
                <li className="flex items-center gap-2.5 font-semibold text-[#2B1A10]">
                  <span className="w-5 h-5 rounded-full bg-[#2F6B3F] text-white inline-flex items-center justify-center shrink-0">
                    <Icon name="check" size={12} strokeWidth={2.5} />
                  </span>
                  <span>Pesanan dicatat</span>
                </li>
                {trackedOrder.status === 'DIBATALKAN' ? (
                  <li className="flex items-center gap-2.5 font-bold text-[#B42318]">
                    <span className="w-5 h-5 rounded-full bg-[#B42318] text-white inline-flex items-center justify-center shrink-0">
                      <Icon name="x" size={12} strokeWidth={2.5} />
                    </span>
                    <span>Pesanan dibatalkan</span>
                  </li>
                ) : (
                  <>
                    <li
                      className={`flex items-center gap-2.5 ${
                        trackedOrder.status === 'DIPROSES' || trackedOrder.status === 'SELESAI'
                          ? 'font-bold text-[#2B1A10]'
                          : 'text-[#6F5A4A]'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full inline-flex items-center justify-center shrink-0 ${
                          trackedOrder.status === 'SELESAI'
                            ? 'bg-[#2F6B3F] text-white'
                            : 'bg-[#F4B63F] text-[#2B1A10]'
                        }`}
                      >
                        {trackedOrder.status === 'SELESAI' ? (
                          <Icon name="check" size={12} strokeWidth={2.5} />
                        ) : (
                          <span className="w-2 h-2 rounded-full bg-[#2B1A10]" />
                        )}
                      </span>
                      <span>Sedang diproses</span>
                    </li>
                    <li
                      className={`flex items-center gap-2.5 ${
                        trackedOrder.status === 'SELESAI'
                          ? 'font-bold text-[#2F6B3F]'
                          : 'text-[#6F5A4A]'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full inline-flex items-center justify-center shrink-0 border ${
                          trackedOrder.status === 'SELESAI'
                            ? 'bg-[#2F6B3F] border-[#2F6B3F] text-white'
                            : 'bg-white border-[#D8C3AE]'
                        }`}
                      >
                        {trackedOrder.status === 'SELESAI' && (
                          <Icon name="check" size={12} strokeWidth={2.5} />
                        )}
                      </span>
                      <span>Selesai</span>
                    </li>
                  </>
                )}
              </ol>
            </div>

            <div className="pt-2 border-t border-[#EFE3D5] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <p className="text-[12px] text-[#6F5A4A] inline-flex items-center gap-1.5">
                <Icon name="lock" size={14} className="shrink-0" />
                <span>Halaman ini bersifat baca-saja. Hubungi Admin Sumoyaki jika ada perubahan pesanan.</span>
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="w-full sm:w-auto min-h-[44px] px-4 py-2 rounded-xl border border-[#D8C3AE] bg-[#FBF4EA] hover:bg-[#F3E6D8] text-[13px] font-bold text-[#2B1A10] cursor-pointer"
              >
                Lacak Pesanan Lain
              </button>
            </div>
          </section>
        )}
      </main>

      <footer className="border-t border-[#EADCCB] bg-[#FFF6EC]/80 py-4 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left text-[12px] text-[#6F5A4A]">
          <p>Sumoyaki · Pelacakan Pesanan Pelanggan (Baca-Saja)</p>
          <p>Takoyaki 5 / 10 / 15 pcs · Okonomiyaki 1 pcs</p>
        </div>
      </footer>
    </div>
  );
}
