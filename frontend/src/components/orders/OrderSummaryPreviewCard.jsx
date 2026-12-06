import React from 'react';
import { Icon, ProductGlyph } from '../icons/SumoyakiIcons';
import { ToppingChip } from './ToppingOptionSelector';
import {
  PRODUCTS,
  ORDER_STATUS,
  PAYMENT_STATUS,
  computeQtyPcs,
} from '../../constants/orderDomain';
import { formatDateDisplayId } from '../../utils/dateUtils';
import { normalizeWhatsappNumber } from '../../utils/whatsappUtils';

export default function OrderSummaryPreviewCard({
  savedOrder = null,
  customerName = '',
  customerWhatsapp = '',
  fulfillmentDate = '',
  orderNotes = '',
  items = [],
}) {
  const isSaved = Boolean(savedOrder);
  const displayItems = isSaved ? savedOrder.items || [] : items;
  const displayName = isSaved ? savedOrder.customer_name : customerName.trim();
  const displayWa = isSaved
    ? savedOrder.customer_whatsapp
    : normalizeWhatsappNumber(customerWhatsapp) || customerWhatsapp.trim();
  const displayDateRaw = isSaved ? savedOrder.fulfillment_date : fulfillmentDate;
  const displayDate = formatDateDisplayId(displayDateRaw) || 'Belum dipilih';
  const displayNotes = isSaved ? savedOrder.notes : orderNotes.trim();

  const totalBoxes = displayItems.reduce((acc, it) => {
    const n = Number(it.box_quantity);
    return acc + (Number.isInteger(n) && n > 0 ? n : 0);
  }, 0);

  const totalPcs = displayItems.reduce(
    (acc, it) => acc + computeQtyPcs(it.box_quantity, it.pieces_per_box),
    0
  );

  const statusMeta = ORDER_STATUS[savedOrder?.status || 'DIPROSES'];
  const paymentMeta = PAYMENT_STATUS[savedOrder?.payment_status || 'BELUM_DIBAYAR'];

  return (
    <aside
      aria-label="Ringkasan Detail Pesanan"
      data-testid="order-summary-preview"
      className="rounded-2xl border border-[#EADCCB] bg-white p-5 space-y-4 shadow-xs"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#6F5A4A]">
            {isSaved ? 'Detail Pesanan Tersimpan' : 'Pratinjau Ringkasan'}
          </p>
          <h3 className="font-heading text-[17px] font-semibold text-[#2B1A10]">
            {isSaved ? savedOrder.order_code : 'Draf Pesanan Baru'}
          </h3>
        </div>
        <span
          className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold ${
            isSaved
              ? 'bg-[#E3F2E1] text-[#2F6B3F]'
              : 'bg-[#FFF6EC] text-[#6F5A4A] border border-[#EADCCB]'
          }`}
        >
          {isSaved ? 'Tersimpan (Mock)' : 'Belum disimpan'}
        </span>
      </div>

      {/* Status Badges */}
      <div className="flex flex-wrap items-center gap-2">
        <span
          style={{ backgroundColor: statusMeta.bgColor, color: statusMeta.textColor }}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold"
        >
          <span style={{ backgroundColor: statusMeta.dotColor }} className="h-1.5 w-1.5 rounded-full" />
          {statusMeta.label}
        </span>
        <span
          style={{ backgroundColor: paymentMeta.bgColor, color: paymentMeta.textColor }}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold"
        >
          <span style={{ backgroundColor: paymentMeta.dotColor }} className="h-1.5 w-1.5 rounded-full" />
          {paymentMeta.label}
        </span>
      </div>

      {/* Identitas & Jadwal */}
      <div className="rounded-xl bg-[#FFF6EC] border border-[#EADCCB] p-3.5 space-y-2 text-[13px]">
        <div className="flex items-center gap-2 text-[#2B1A10]">
          <Icon name="user" size={15} className="text-[#6F5A4A]" />
          <span className="font-bold">{displayName || 'Nama pelanggan belum diisi'}</span>
        </div>
        <div className="flex items-center gap-2 text-[#6F5A4A]">
          <Icon name="wa" size={15} />
          <span>{displayWa || 'Nomor WhatsApp belum diisi'}</span>
        </div>
        <div className="flex items-center gap-2 text-[#6F5A4A]">
          <Icon name="cal" size={15} />
          <span>{displayDate}</span>
        </div>
        {displayNotes && (
          <div className="flex items-start gap-2 text-[#6F5A4A] pt-1 border-t border-[#EADCCB]">
            <Icon name="info" size={14} className="mt-0.5" />
            <span className="text-[12px]">{displayNotes}</span>
          </div>
        )}
      </div>

      {/* Daftar Item */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.06em] text-[#6F5A4A]">
          <span>Item Pesanan</span>
          <span>
            {totalBoxes} box · {totalPcs} pcs
          </span>
        </div>

        <div className="space-y-2">
          {displayItems.map((it, idx) => {
            const productMeta = PRODUCTS[it.product_type] || PRODUCTS.TAKOYAKI;
            const itemPcs = computeQtyPcs(it.box_quantity, it.pieces_per_box);
            const sizeLabel =
              it.product_type === 'TAKOYAKI' ? `Box isi ${it.pieces_per_box} pcs` : '1 pcs / box';

            return (
              <div
                key={it.id || it.localId || idx}
                data-testid={`summary-item-${idx}`}
                className="flex items-center justify-between gap-2.5 rounded-xl border border-[#EADCCB] bg-white p-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <ProductGlyph productType={it.product_type} size={32} />
                  <div className="min-w-0">
                    <p className="text-[13px] font-bold text-[#2B1A10] truncate">
                      {productMeta.label}
                    </p>
                    <p className="text-[12px] text-[#6F5A4A]">
                      {sizeLabel} · {it.box_quantity || 0} box · {itemPcs} pcs
                    </p>
                  </div>
                </div>
                <ToppingChip toppingKey={it.topping_option} />
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
