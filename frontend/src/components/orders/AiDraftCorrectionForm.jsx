import React, { useState } from 'react';
import CustomerIdentityFields from './CustomerIdentityFields';
import FulfillmentDateField from './FulfillmentDateField';
import ProductAndBoxSelector from './ProductAndBoxSelector';
import ToppingOptionSelector from './ToppingOptionSelector';
import { Icon } from '../icons/SumoyakiIcons';
import {
  PRODUCTS,
  computeQtyPcs,
  createEmptyOrderItem,
} from '../../constants/orderDomain';

export default function AiDraftCorrectionForm({
  draftResult,
  rawText = '',
  onSaveCorrection,
  onCancel,
}) {
  const extraction = draftResult?.extraction || {};
  const uncertainFields = draftResult?.uncertain_fields || [];

  const [customerName, setCustomerName] = useState(extraction.customer_name || '');
  const [customerWhatsapp, setCustomerWhatsapp] = useState(extraction.customer_whatsapp || '');
  const [fulfillmentDate, setFulfillmentDate] = useState(extraction.fulfillment_date || '');
  const [orderNotes, setOrderNotes] = useState(extraction.notes || '');
  const [items, setItems] = useState(() =>
    Array.isArray(extraction.items) && extraction.items.length > 0
      ? extraction.items.map((it, idx) => ({
          localId: `draft-edit-item-${idx + 1}-${Date.now()}`,
          product_type: it.product_type || 'TAKOYAKI',
          pieces_per_box: Number(it.pieces_per_box) || 10,
          box_quantity: Number(it.box_quantity) || 1,
          topping_option: it.topping_option || '',
          notes: it.notes || '',
        }))
      : [createEmptyOrderItem(1)]
  );

  const updateItemField = (localId, updater) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.localId !== localId) return item;
        return typeof updater === 'function' ? updater(item) : { ...item, ...updater };
      })
    );
  };

  const handleProductChange = (localId, nextProduct) => {
    updateItemField(localId, (current) => ({
      ...current,
      product_type: nextProduct,
      pieces_per_box:
        nextProduct === 'OKONOMIYAKI'
          ? 1
          : PRODUCTS.TAKOYAKI.allowedPiecesPerBox.includes(Number(current.pieces_per_box))
          ? Number(current.pieces_per_box)
          : PRODUCTS.TAKOYAKI.defaultPiecesPerBox,
    }));
  };

  const handleAddItem = () => {
    setItems((prev) => [...prev, createEmptyOrderItem(prev.length + 1)]);
  };

  const handleRemoveItem = (localId) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((item) => item.localId !== localId));
  };

  const handleSubmitCorrection = (e) => {
    e.preventDefault();
    const correctedExtraction = {
      customer_name: customerName.trim() || null,
      customer_whatsapp: customerWhatsapp.trim() || null,
      fulfillment_date: fulfillmentDate || null,
      notes: orderNotes.trim(),
      items: items.map((item) => ({
        product_type: item.product_type,
        pieces_per_box: Number(item.pieces_per_box),
        box_quantity: Math.max(1, Number(item.box_quantity) || 1),
        qty_pcs: computeQtyPcs(
          Math.max(1, Number(item.box_quantity) || 1),
          Number(item.pieces_per_box)
        ),
        topping_option: item.topping_option || null,
        notes: item.notes || '',
      })),
    };

    onSaveCorrection(correctedExtraction);
  };

  const totalBoxes = items.reduce((sum, it) => sum + (Number(it.box_quantity) || 0), 0);
  const totalPcs = items.reduce(
    (sum, it) => sum + computeQtyPcs(it.box_quantity, it.pieces_per_box),
    0
  );

  return (
    <form
      onSubmit={handleSubmitCorrection}
      aria-label="Formulir Koreksi Draft AI"
      className="space-y-6"
    >
      <div className="rounded-xl bg-[#FFF8E1] border border-[#F4B63F] px-4 py-3 text-[12px] text-[#7A4E00] flex items-center gap-2">
        <Icon name="edit" size={16} />
        <span>
          Perubahan yang Anda simpan di sini hanya memperbarui <strong>draft</strong>, belum membuat pesanan baru.
        </span>
      </div>

      <CustomerIdentityFields
        customerName={customerName}
        customerWhatsapp={customerWhatsapp}
        onChangeName={setCustomerName}
        onChangeWhatsapp={setCustomerWhatsapp}
        onBlurName={() => {}}
        onBlurWhatsapp={() => {}}
      />

      <FulfillmentDateField
        fulfillmentDate={fulfillmentDate}
        orderNotes={orderNotes}
        uncertainFields={uncertainFields}
        rawChatText={rawText}
        onChangeDate={setFulfillmentDate}
        onBlurDate={() => {}}
        onChangeNotes={setOrderNotes}
      />

      <section aria-labelledby="draft-edit-items" className="space-y-4 border-t border-[#EADCCB] pt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3
            id="draft-edit-items"
            className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#6F5A4A]"
          >
            Koreksi Item Draft
          </h3>
          <span className="text-[12px] font-bold text-[#6F5A4A]">
            {items.length} baris · {totalBoxes} box · {totalPcs} pcs
          </span>
        </div>

        <div className="space-y-4">
          {items.map((item, idx) => (
            <div
              key={item.localId}
              className="rounded-xl border border-[#E6D5C3] bg-[#FBF4EA]/50 p-4 space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-bold text-[#2B1A10]">Item #{idx + 1}</span>
                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(item.localId)}
                    className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#B42318] hover:underline cursor-pointer"
                  >
                    <Icon name="trash" size={14} />
                    Hapus Item
                  </button>
                )}
              </div>

              <ProductAndBoxSelector
                index={idx}
                item={item}
                onChangeProduct={(nextProduct) => handleProductChange(item.localId, nextProduct)}
                onChangePiecesPerBox={(nextSize) =>
                  updateItemField(item.localId, { pieces_per_box: nextSize })
                }
                onChangeBoxQuantity={(nextBoxes) =>
                  updateItemField(item.localId, { box_quantity: nextBoxes })
                }
                onBlurBoxQuantity={() => {}}
              />

              <ToppingOptionSelector
                index={idx}
                item={item}
                onChangeTopping={(nextTopping) =>
                  updateItemField(item.localId, { topping_option: nextTopping })
                }
              />
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={handleAddItem}
          className="w-full min-h-[42px] rounded-xl border border-dashed border-[#AE3024] text-[#AE3024] hover:bg-[#FFE9D9]/50 font-bold text-[13px] inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Icon name="plus" size={16} />
          Tambah Item ke Draft
        </button>
      </section>

      <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-[#EADCCB]">
        <button
          type="submit"
          className="flex-1 min-h-[46px] px-4 rounded-xl bg-[#AE3024] hover:bg-[#8F241A] text-white font-bold text-[14px] inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Icon name="check" size={18} />
          Simpan Koreksi Draft
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="min-h-[46px] px-4 rounded-xl border border-[#D8C3AE] bg-[#FBF4EA] hover:bg-[#F3E6D8] text-[#2B1A10] font-semibold text-[13px] cursor-pointer"
        >
          Batal
        </button>
      </div>
    </form>
  );
}
