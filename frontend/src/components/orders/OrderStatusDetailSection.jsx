import React, { useState } from 'react';
import { ORDER_STATUS, PAYMENT_STATUS } from '../../constants/orderDomain';
import { PaymentBadge, StatusBadge } from './OrderCard';
import { Icon } from '../icons/SumoyakiIcons';
import {
  simulateUpdateOrderStatus,
  simulateUpdatePaymentStatus,
} from '../../utils/mockOrderService';

const STATUS_DESCRIPTIONS = {
  DIPROSES: 'Pesanan aktif diproses. Dapat ditandai Selesai atau Dibatalkan.',
  SELESAI: 'Status final. Pesanan sudah tuntas dan tidak dapat diubah lagi.',
  DIBATALKAN: 'Status final. Pesanan dikecualikan dari metrik permintaan.',
};

const SOURCE_LABELS = {
  MANUAL: 'Input Manual Admin',
  AI_CHAT: 'Input Cepat Chat AI',
};

export default function OrderStatusDetailSection({
  order,
  onOrderUpdated,
  onPersistStatus,
  onPersistPaymentStatus,
}) {
  const [statusReason, setStatusReason] = useState('');
  const [simulateError, setSimulateError] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState(null);
  const [paymentFeedback, setPaymentFeedback] = useState(null);
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);

  if (!order) return null;

  const statusMeta = ORDER_STATUS[order.status] || ORDER_STATUS.DIPROSES;
  const paymentMeta = PAYMENT_STATUS[order.payment_status] || PAYMENT_STATUS.BELUM_DIBAYAR;
  const isTerminal = order.status === 'SELESAI' || order.status === 'DIBATALKAN';
  const sourceLabel = SOURCE_LABELS[order.source] || 'Input Manual Admin';

  async function handleMarkCompleted() {
    if (typeof onPersistStatus === 'function' && !simulateError) {
      try {
        const updatedOrder = await onPersistStatus(order, 'SELESAI', statusReason);
        setStatusFeedback({
          type: 'success',
          message: 'Status pesanan berhasil diperbarui menjadi Selesai.',
        });
        setStatusReason('');
        setConfirmCancelOpen(false);
        if (typeof onOrderUpdated === 'function') {
          onOrderUpdated(updatedOrder);
        }
      } catch (err) {
        setStatusFeedback({
          type: 'error',
          message: err?.normalized?.message || 'Gagal memperbarui status pesanan.',
        });
      }
      return;
    }

    const result = simulateUpdateOrderStatus(order, 'SELESAI', {
      reason: statusReason,
      simulateError,
    });

    if (!result.ok) {
      setStatusFeedback({
        type: 'error',
        message: result.message,
      });
      return;
    }

    setStatusFeedback({
      type: 'success',
      message: 'Status pesanan berhasil diperbarui menjadi Selesai.',
    });
    setStatusReason('');
    setConfirmCancelOpen(false);
    if (typeof onOrderUpdated === 'function') {
      onOrderUpdated(result.order);
    }
  }

  async function handleConfirmCancel() {
    if (typeof onPersistStatus === 'function' && !simulateError) {
      try {
        const updatedOrder = await onPersistStatus(
          order,
          'DIBATALKAN',
          statusReason || 'Dibatalkan oleh Admin'
        );
        setStatusFeedback({
          type: 'success',
          message: 'Pesanan berhasil dibatalkan. Status pembayaran tidak berubah otomatis.',
        });
        setStatusReason('');
        setConfirmCancelOpen(false);
        if (typeof onOrderUpdated === 'function') {
          onOrderUpdated(updatedOrder);
        }
      } catch (err) {
        setStatusFeedback({
          type: 'error',
          message: err?.normalized?.message || 'Gagal membatalkan pesanan.',
        });
      }
      return;
    }

    const result = simulateUpdateOrderStatus(order, 'DIBATALKAN', {
      reason: statusReason || 'Dibatalkan oleh Admin',
      simulateError,
    });

    if (!result.ok) {
      setStatusFeedback({
        type: 'error',
        message: result.message,
      });
      return;
    }

    setStatusFeedback({
      type: 'success',
      message: 'Pesanan berhasil dibatalkan. Status pembayaran tidak berubah otomatis.',
    });
    setStatusReason('');
    setConfirmCancelOpen(false);
    if (typeof onOrderUpdated === 'function') {
      onOrderUpdated(result.order);
    }
  }

  async function handlePaymentChange(nextPaymentStatus) {
    if (order.payment_status === nextPaymentStatus) return;

    if (typeof onPersistPaymentStatus === 'function' && !simulateError) {
      try {
        const updatedOrder = await onPersistPaymentStatus(order, nextPaymentStatus);
        setPaymentFeedback({
          type: 'success',
          message:
            nextPaymentStatus === 'LUNAS'
              ? 'Status pembayaran diperbarui menjadi Lunas.'
              : 'Status pembayaran diperbarui menjadi Belum Dibayar.',
        });
        if (typeof onOrderUpdated === 'function') {
          onOrderUpdated(updatedOrder);
        }
      } catch (err) {
        setPaymentFeedback({
          type: 'error',
          message: err?.normalized?.message || 'Gagal memperbarui status pembayaran.',
        });
      }
      return;
    }

    const result = simulateUpdatePaymentStatus(order, nextPaymentStatus, {
      simulateError,
    });

    if (!result.ok) {
      setPaymentFeedback({
        type: 'error',
        message: result.message,
      });
      return;
    }

    setPaymentFeedback({
      type: 'success',
      message:
        nextPaymentStatus === 'LUNAS'
          ? 'Status pembayaran diperbarui menjadi Lunas.'
          : 'Status pembayaran diperbarui menjadi Belum Dibayar.',
    });
    if (typeof onOrderUpdated === 'function') {
      onOrderUpdated(result.order);
    }
  }

  return (
    <section
      aria-labelledby="status-detail-heading"
      data-testid="order-status-detail-section"
      className="rounded-2xl border border-[#EADCCB] bg-white shadow-2xs p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFE9D9] text-[#AE3024]">
            <Icon name="receipt" size={18} />
          </span>
          <div>
            <h3
              id="status-detail-heading"
              className="font-heading text-[16px] font-semibold text-[#2B1A10]"
            >
              Detail Status Pesanan
            </h3>
            <p className="text-[12px] text-[#6F5A4A]">
              Posisi pengerjaan dan status pembayaran dikelola secara terpisah.
            </p>
          </div>
        </div>

        <span className="inline-flex items-center rounded-full border border-[#EADCCB] bg-[#FFF6EC] px-2.5 py-1 text-[11px] font-bold text-[#6F5A4A]">
          {sourceLabel}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div
          data-testid="status-summary-card"
          className="rounded-xl border border-[#EADCCB] bg-[#FFF6EC] p-4 space-y-2"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#6F5A4A]">
              Status Pesanan
            </span>
            <StatusBadge status={order.status} />
          </div>
          <p className="text-[12px] text-[#6F5A4A] leading-relaxed">
            {STATUS_DESCRIPTIONS[order.status] || STATUS_DESCRIPTIONS.DIPROSES}
          </p>
          {isTerminal && (
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#5B4A3C]">
              <Icon name="lock" size={13} />
              <span>Status terminal · tidak dapat diubah</span>
            </p>
          )}
        </div>

        <div
          data-testid="payment-summary-card"
          className="rounded-xl border border-[#EADCCB] bg-[#FFF6EC] p-4 space-y-2"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#6F5A4A]">
              Status Pembayaran
            </span>
            <PaymentBadge paymentStatus={order.payment_status} />
          </div>
          <p className="text-[12px] text-[#6F5A4A] leading-relaxed">
            {order.payment_status === 'LUNAS'
              ? 'Pembayaran sudah diterima dan tercatat lunas.'
              : 'Menunggu konfirmasi pelunasan dari pelanggan.'}
          </p>
        </div>
      </div>

      <div
        data-testid="status-transition-control"
        className="rounded-xl border border-[#EADCCB] bg-[#FBF4EA]/70 p-4 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[13px] font-bold text-[#2B1A10]">Kontrol Ubah Status Pesanan</p>
            <p className="text-[12px] text-[#6F5A4A]">
              Transisi yang sah hanya dari Diproses menjadi Selesai atau Dibatalkan.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-[12px] font-semibold text-[#6F5A4A] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={simulateError}
              onChange={(e) => {
                setSimulateError(e.target.checked);
                setStatusFeedback(null);
              }}
              className="h-4 w-4 rounded border-[#D6C3AE] accent-[#AE3024]"
            />
            <span>Simulasi error server</span>
          </label>
        </div>

        {statusFeedback && (
          <div
            role={statusFeedback.type === 'error' ? 'alert' : 'status'}
            className={`rounded-xl border px-3.5 py-2.5 text-[13px] font-semibold flex items-start gap-2 ${
              statusFeedback.type === 'error'
                ? 'border-[#F3B7B1] bg-[#FDE7E4] text-[#B42318]'
                : 'border-[#B9DFB4] bg-[#E3F2E1] text-[#2F6B3F]'
            }`}
          >
            <Icon name={statusFeedback.type === 'error' ? 'alert' : 'check'} size={16} />
            <span>{statusFeedback.message}</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={statusReason}
            onChange={(e) => setStatusReason(e.target.value)}
            disabled={isTerminal}
            placeholder={
              isTerminal
                ? 'Status sudah final dan terkunci'
                : 'Alasan perubahan status (opsional, mis. sudah diambil pelanggan)'
            }
            aria-label="Alasan perubahan status"
            className="flex-1 min-h-[44px] rounded-xl border border-[#EADCCB] bg-white px-3.5 text-[13px] text-[#2B1A10] placeholder:text-[#756050] disabled:bg-[#F3ECE3] disabled:text-[#5B4A3C]"
          />
          <button
            type="button"
            onClick={handleMarkCompleted}
            disabled={isTerminal}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#2F6B3F] hover:bg-[#245330] disabled:bg-[#E7DDD0] disabled:text-[#5B4A3C] disabled:cursor-not-allowed text-white text-[13px] font-bold transition-colors cursor-pointer shrink-0"
          >
            <Icon name="check" size={16} />
            <span>{isTerminal ? 'Status Terkunci' : 'Tandai Selesai'}</span>
          </button>

          {!isTerminal && !confirmCancelOpen && (
            <button
              type="button"
              onClick={() => {
                setConfirmCancelOpen(true);
                setStatusFeedback(null);
              }}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl border border-[#F3B7B1] bg-[#FDE7E4] hover:bg-[#FAD4CF] text-[#B42318] text-[13px] font-bold transition-colors cursor-pointer shrink-0"
            >
              <Icon name="x" size={16} />
              <span>Batalkan Pesanan</span>
            </button>
          )}
        </div>

        {!isTerminal && confirmCancelOpen && (
          <div
            role="region"
            aria-label="Konfirmasi pembatalan pesanan"
            data-testid="cancel-confirmation-box"
            className="rounded-xl border border-[#F3B7B1] bg-[#FFF5F4] p-3.5 space-y-2.5"
          >
            <p className="text-[13px] font-bold text-[#B42318]">
              Konfirmasi Batalkan Pesanan
            </p>
            <p className="text-[12px] text-[#6F5A4A]">
              Pesanan berstatus Dibatalkan bersifat final, dikecualikan dari metrik permintaan, dan tidak mengubah status pembayaran secara otomatis.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleConfirmCancel}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-[#B42318] hover:bg-[#911B12] text-white text-[12px] font-bold transition-colors cursor-pointer"
              >
                <span>Ya, Batalkan Pesanan</span>
              </button>
              <button
                type="button"
                onClick={() => setConfirmCancelOpen(false)}
                className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-xl border border-[#EADCCB] bg-white hover:bg-[#FFF8F0] text-[#2B1A10] text-[12px] font-bold transition-colors cursor-pointer"
              >
                <span>Kembali</span>
              </button>
            </div>
          </div>
        )}
      </div>

      <div
        data-testid="payment-status-control"
        className="rounded-xl border border-[#EADCCB] bg-[#FBF4EA]/70 p-4 space-y-3"
      >
        <div>
          <p className="text-[13px] font-bold text-[#2B1A10]">Kontrol Status Pembayaran</p>
          <p className="text-[12px] text-[#6F5A4A]">
            Dikelola terpisah dari status pesanan dan tetap dapat diperbarui meski pesanan sudah Selesai atau Dibatalkan.
          </p>
        </div>

        {paymentFeedback && (
          <div
            role={paymentFeedback.type === 'error' ? 'alert' : 'status'}
            className={`rounded-xl border px-3.5 py-2.5 text-[13px] font-semibold flex items-start gap-2 ${
              paymentFeedback.type === 'error'
                ? 'border-[#F3B7B1] bg-[#FDE7E4] text-[#B42318]'
                : 'border-[#B9DFB4] bg-[#E3F2E1] text-[#2F6B3F]'
            }`}
          >
            <Icon name={paymentFeedback.type === 'error' ? 'alert' : 'check'} size={16} />
            <span>{paymentFeedback.message}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => handlePaymentChange('BELUM_DIBAYAR')}
            aria-pressed={order.payment_status === 'BELUM_DIBAYAR'}
            className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl border text-[13px] font-bold transition-colors cursor-pointer ${
              order.payment_status === 'BELUM_DIBAYAR'
                ? 'border-[#B42318] bg-[#FDE7E4] text-[#B42318]'
                : 'border-[#EADCCB] bg-white hover:bg-[#FFF6EC] text-[#2B1A10]'
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-[#B42318]" aria-hidden="true" />
            <span>Tandai Belum Dibayar</span>
          </button>

          <button
            type="button"
            onClick={() => handlePaymentChange('LUNAS')}
            aria-pressed={order.payment_status === 'LUNAS'}
            className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl border text-[13px] font-bold transition-colors cursor-pointer ${
              order.payment_status === 'LUNAS'
                ? 'border-[#2F6B3F] bg-[#E3F2E1] text-[#2F6B3F]'
                : 'border-[#EADCCB] bg-white hover:bg-[#FFF6EC] text-[#2B1A10]'
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-[#2F6B3F]" aria-hidden="true" />
            <span>Tandai Lunas</span>
          </button>
        </div>
      </div>
    </section>
  );
}
