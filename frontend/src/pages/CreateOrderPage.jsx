import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import AdminShell from '../components/layout/AdminShell';
import CustomerIdentityFields from '../components/orders/CustomerIdentityFields';
import FulfillmentDateField from '../components/orders/FulfillmentDateField';
import ProductAndBoxSelector from '../components/orders/ProductAndBoxSelector';
import ToppingOptionSelector from '../components/orders/ToppingOptionSelector';
import FormErrorBanner from '../components/orders/FormErrorBanner';
import OrderSummaryPreviewCard from '../components/orders/OrderSummaryPreviewCard';
import { Icon, ProductGlyph } from '../components/icons/SumoyakiIcons';
import {
  normalizeWhatsappNumber,
  validateCustomerName,
  validateCustomerWhatsapp,
} from '../utils/whatsappUtils';
import { validateFulfillmentDate } from '../utils/dateUtils';
import {
  validateFullOrderForm,
  validateOrderNotes,
  mapApiErrorToFormState,
} from '../utils/orderFormValidation';
import { simulateCreateOrder } from '../utils/mockOrderService';
import {
  PRODUCTS,
  TOPPING_OPTIONS,
  ORDER_STATUS,
  PAYMENT_STATUS,
  createEmptyOrderItem,
  computeQtyPcs,
  validateOrderItem,
  buildOrderItemPayload,
} from '../constants/orderDomain';

export default function CreateOrderPage({ initialDraft = null, onSubmitOrder = null }) {
  const location = useLocation();
  const resolvedDraft = initialDraft || location.state?.initialDraft || null;
  const [customerName, setCustomerName] = useState(resolvedDraft?.customer_name || '');
  const [customerWhatsapp, setCustomerWhatsapp] = useState(resolvedDraft?.customer_whatsapp || '');
  const [fulfillmentDate, setFulfillmentDate] = useState(resolvedDraft?.fulfillment_date || '');
  const [orderNotes, setOrderNotes] = useState(resolvedDraft?.notes || '');
  const [items, setItems] = useState(() =>
    Array.isArray(resolvedDraft?.items) && resolvedDraft.items.length > 0
      ? resolvedDraft.items.map((it, idx) => ({
          localId: `draft-item-${idx + 1}`,
          product_type: it.product_type || 'TAKOYAKI',
          pieces_per_box: Number(it.pieces_per_box) || 10,
          box_quantity: Number(it.box_quantity) || 1,
          topping_option: it.topping_option || 'OCTOPUS',
          notes: it.notes || '',
        }))
      : [createEmptyOrderItem(1)]
  );
  const uncertainFields = resolvedDraft?.uncertain_fields || [];
  const rawChatText = resolvedDraft?.raw_text || '';
  const fallbackReason = resolvedDraft?.fallback_reason || '';
  const [fieldErrors, setFieldErrors] = useState({});
  const [itemErrors, setItemErrors] = useState({});
  const [touchedFields, setTouchedFields] = useState({});
  const [bannerState, setBannerState] = useState({
    title: '',
    message: '',
    summaryList: [],
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [savedOrder, setSavedOrder] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const updateItemField = (localId, updater) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.localId !== localId) return item;
        const updated = typeof updater === 'function' ? updater(item) : { ...item, ...updater };
        if (itemErrors[localId]) {
          setItemErrors((errs) => ({
            ...errs,
            [localId]: validateOrderItem(updated),
          }));
        }
        return updated;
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

  const handlePiecesPerBoxChange = (localId, nextSize) => {
    updateItemField(localId, { pieces_per_box: nextSize });
  };

  const handleBoxQuantityChange = (localId, nextBoxes) => {
    updateItemField(localId, { box_quantity: nextBoxes });
  };

  const handleToppingChange = (localId, nextTopping) => {
    updateItemField(localId, { topping_option: nextTopping });
  };

  const handleBlurBoxQuantity = (item) => {
    setItemErrors((prev) => ({
      ...prev,
      [item.localId]: validateOrderItem(item),
    }));
  };

  const handleChangeName = (value) => {
    setCustomerName(value);
    if (touchedFields.customer_name) {
      setFieldErrors((prev) => ({ ...prev, customer_name: validateCustomerName(value) }));
    }
  };

  const handleBlurName = () => {
    setTouchedFields((prev) => ({ ...prev, customer_name: true }));
    setFieldErrors((prev) => ({ ...prev, customer_name: validateCustomerName(customerName) }));
  };

  const handleChangeWhatsapp = (value) => {
    setCustomerWhatsapp(value);
    if (touchedFields.customer_whatsapp) {
      setFieldErrors((prev) => ({
        ...prev,
        customer_whatsapp: validateCustomerWhatsapp(value),
      }));
    }
  };

  const handleBlurWhatsapp = () => {
    setTouchedFields((prev) => ({ ...prev, customer_whatsapp: true }));
    setFieldErrors((prev) => ({
      ...prev,
      customer_whatsapp: validateCustomerWhatsapp(customerWhatsapp),
    }));
  };

  const handleChangeDate = (value) => {
    setFulfillmentDate(value);
    if (touchedFields.fulfillment_date) {
      setFieldErrors((prev) => ({
        ...prev,
        fulfillment_date: validateFulfillmentDate(value),
      }));
    }
  };

  const handleBlurDate = () => {
    setTouchedFields((prev) => ({ ...prev, fulfillment_date: true }));
    setFieldErrors((prev) => ({
      ...prev,
      fulfillment_date: validateFulfillmentDate(fulfillmentDate),
    }));
  };

  const handleChangeNotes = (value) => {
    setOrderNotes(value);
    setFieldErrors((prev) => ({
      ...prev,
      notes: validateOrderNotes(value),
    }));
  };

  const handleAddItem = () => {
    setItems((prev) => [...prev, createEmptyOrderItem(prev.length + 1)]);
  };

  const handleRemoveItem = (localId) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((item) => item.localId !== localId) : prev));
    setItemErrors((prev) => {
      const next = { ...prev };
      delete next[localId];
      return next;
    });
  };

  const handleResetForm = () => {
    setCustomerName('');
    setCustomerWhatsapp('');
    setFulfillmentDate('');
    setOrderNotes('');
    setItems([createEmptyOrderItem(1)]);
    setFieldErrors({});
    setItemErrors({});
    setTouchedFields({});
    setBannerState({ title: '', message: '', summaryList: [] });
    setSavedOrder(null);
    setCopiedCode(false);
  };

  const handleCopyOrderCode = async () => {
    if (!savedOrder?.order_code) return;
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(savedOrder.order_code);
      }
      setCopiedCode(true);
    } catch {
      setCopiedCode(false);
    }
  };

  const totalBoxes = items.reduce((acc, item) => {
    const n = Number(item.box_quantity);
    return acc + (Number.isInteger(n) && n > 0 ? n : 0);
  }, 0);
  const totalPcs = items.reduce(
    (acc, item) => acc + computeQtyPcs(item.box_quantity, item.pieces_per_box),
    0
  );

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    setSavedOrder(null);
    const validation = validateFullOrderForm({
      customerName,
      customerWhatsapp,
      fulfillmentDate,
      orderNotes,
      items,
    });

    setTouchedFields({
      customer_name: true,
      customer_whatsapp: true,
      fulfillment_date: true,
    });
    setFieldErrors(validation.fieldErrors);
    setItemErrors(validation.itemErrors);

    if (!validation.isValid) {
      setBannerState({
        title: `Terdapat ${validation.summaryList.length} kolom yang perlu diperbaiki`,
        message: 'Mohon lengkapi atau perbaiki kolom bertanda merah sebelum menyimpan pesanan.',
        summaryList: validation.summaryList,
      });
      return;
    }

    setBannerState({ title: '', message: '', summaryList: [] });

    const payload = {
      customer_name: customerName.trim(),
      customer_whatsapp: normalizeWhatsappNumber(customerWhatsapp),
      fulfillment_date: fulfillmentDate.trim(),
      ...(orderNotes.trim() ? { notes: orderNotes.trim() } : {}),
      items: items.map(buildOrderItemPayload),
    };

    if (typeof onSubmitOrder === 'function') {
      try {
        setIsSubmitting(true);
        const result = await onSubmitOrder(payload);
        setSavedOrder(result?.data || result || simulateCreateOrder(payload));
      } catch (err) {
        const mapped = mapApiErrorToFormState(err, items);
        setFieldErrors((prev) => ({ ...prev, ...mapped.fieldErrors }));
        setItemErrors((prev) => ({ ...prev, ...mapped.itemErrors }));
        setBannerState({
          title: mapped.bannerTitle,
          message: mapped.bannerMessage,
          summaryList: mapped.summaryList,
        });
      } finally {
        setIsSubmitting(false);
      }
    } else {
      setSavedOrder(simulateCreateOrder(payload));
      setCopiedCode(false);
    }
  };

  return (
    <AdminShell
      title="Catat Pesanan"
      subtitle="Formulir pencatatan pesanan manual terpadu untuk Takoyaki dan Okonomiyaki"
    >
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 items-start">
        <div className="min-w-0 bg-white rounded-2xl border border-[#EADCCB] shadow-xs overflow-hidden">
        {/* Form Header & Mode Tabs */}
        <div className="px-5 sm:px-7 pt-5 pb-0 border-b border-[#EADCCB] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
            <div>
              <h2 className="font-heading text-[20px] font-semibold text-[#2B1A10]">
                Tambah Pesanan Baru
              </h2>
              <p className="text-[13px] text-[#6F5A4A]">
                Catat identitas pelanggan, jadwal pemenuhan, serta satu atau beberapa baris item pesanan.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                style={{
                  backgroundColor: ORDER_STATUS.DIPROSES.bgColor,
                  color: ORDER_STATUS.DIPROSES.textColor,
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-bold"
              >
                <span
                  style={{ backgroundColor: ORDER_STATUS.DIPROSES.dotColor }}
                  className="h-1.5 w-1.5 rounded-full"
                />
                Status Awal: {ORDER_STATUS.DIPROSES.label}
              </span>
              <span
                style={{
                  backgroundColor: PAYMENT_STATUS.BELUM_DIBAYAR.bgColor,
                  color: PAYMENT_STATUS.BELUM_DIBAYAR.textColor,
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-bold"
              >
                <span
                  style={{ backgroundColor: PAYMENT_STATUS.BELUM_DIBAYAR.dotColor }}
                  className="h-1.5 w-1.5 rounded-full"
                />
                {PAYMENT_STATUS.BELUM_DIBAYAR.label}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 w-full sm:max-w-md" role="tablist" aria-label="Metode pencatatan pesanan">
            <button
              type="button"
              role="tab"
              aria-selected="true"
              className="flex items-center justify-center gap-1.5 sm:gap-2 min-h-[46px] px-2 sm:px-3 border-b-[3px] border-[#AE3024] text-[#8F241A] font-bold text-[13px] sm:text-[14px]"
            >
              <Icon name="edit" size={18} className="text-[#AE3024]" />
              <span>Input Manual</span>
            </button>
            <div
              role="tab"
              aria-selected="false"
              aria-disabled="true"
              className="flex items-center justify-center gap-1.5 sm:gap-2 min-h-[46px] px-2 sm:px-3 border-b border-[#EADCCB] text-[#6F5A4A]/70 font-semibold text-[12px] sm:text-[13px] cursor-not-allowed"
            >
              <Icon name="spark" size={17} />
              <span>Input Chat AI (Segera)</span>
            </div>
          </div>
        </div>

        {/* Main Order Form */}
        <form onSubmit={handleSubmit} noValidate className="p-5 sm:p-7 space-y-7">
          {savedOrder && (
            <div
              role="status"
              data-testid="order-save-success"
              className="rounded-xl border border-[#B7DFB9] bg-[#E3F2E1] p-4 sm:p-5 text-[#2B1A10] space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#2F6B3F] text-white">
                    <Icon name="check" size={18} />
                  </span>
                  <div className="space-y-0.5">
                    <p className="font-heading text-[15px] font-semibold text-[#2F6B3F]">
                      {savedOrder.is_mock
                        ? 'Pesanan berhasil disimpan (Simulasi Mock)'
                        : 'Pesanan berhasil disimpan'}
                    </p>
                    <p className="text-[13px] text-[#2B1A10]">
                      Atas nama <strong>{savedOrder.customer_name}</strong> · Jadwal{' '}
                      <strong>{savedOrder.fulfillment_date}</strong>
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-white text-[#2F6B3F] border border-[#B7DFB9]">
                  {ORDER_STATUS[savedOrder.status]?.label || savedOrder.status} ·{' '}
                  {PAYMENT_STATUS[savedOrder.payment_status]?.label || savedOrder.payment_status}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-white border border-[#B7DFB9] px-3.5 py-2.5">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#6F5A4A]">
                    Kode Pesanan
                  </p>
                  <p
                    data-testid="mock-order-code"
                    className="font-heading text-[18px] font-bold text-[#2B1A10] tracking-wide"
                  >
                    {savedOrder.order_code}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyOrderCode}
                    className="min-h-[38px] px-3 inline-flex items-center gap-1.5 rounded-lg border border-[#EADCCB] bg-[#FBF4EA] text-[#2B1A10] text-[12px] font-bold hover:bg-[#FFF1CC] transition-colors"
                  >
                    <Icon name="copy" size={15} />
                    <span>{copiedCode ? 'Tersalin' : 'Salin Kode'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetForm}
                    className="min-h-[38px] px-3 inline-flex items-center gap-1.5 rounded-lg bg-[#2F6B3F] text-white text-[12px] font-bold hover:bg-[#245330] transition-colors"
                  >
                    <Icon name="plus" size={15} />
                    <span>Catat Pesanan Baru</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {rawChatText.trim() && (
            <div
              data-testid="manual-fallback-raw-chat"
              className="rounded-xl border border-[#F4B63F] bg-[#FFF8E1] p-4 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[12px] font-bold uppercase tracking-wider text-[#7A4E00] inline-flex items-center gap-1.5">
                  <Icon name="spark" size={14} />
                  Referensi Teks Chat WhatsApp
                </p>
                {fallbackReason && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-white border border-[#F4B63F] text-[11px] font-bold text-[#7A4E00]">
                    {fallbackReason}
                  </span>
                )}
              </div>
              <p className="text-[13px] text-[#2B1A10] bg-white/80 rounded-lg border border-[#F4B63F]/50 p-3 whitespace-pre-wrap break-words">
                {rawChatText}
              </p>
              <p className="text-[11px] text-[#7A4E00]">
                Teks chat tetap dipertahankan agar Anda dapat mencatat pesanan secara manual tanpa mengetik ulang dari awal.
              </p>
            </div>
          )}

          <FormErrorBanner
            title={bannerState.title}
            message={bannerState.message}
            summaryList={bannerState.summaryList}
            onDismiss={() => setBannerState({ title: '', message: '', summaryList: [] })}
          />

          {/* Section 1: Data Pelanggan */}
          <CustomerIdentityFields
            customerName={customerName}
            customerWhatsapp={customerWhatsapp}
            nameError={fieldErrors.customer_name || ''}
            whatsappError={fieldErrors.customer_whatsapp || ''}
            onChangeName={handleChangeName}
            onChangeWhatsapp={handleChangeWhatsapp}
            onBlurName={handleBlurName}
            onBlurWhatsapp={handleBlurWhatsapp}
          />

          {/* Section 2: Jadwal Pemenuhan & Catatan */}
          <FulfillmentDateField
            fulfillmentDate={fulfillmentDate}
            orderNotes={orderNotes}
            dateError={fieldErrors.fulfillment_date || ''}
            notesError={fieldErrors.notes || ''}
            uncertainFields={uncertainFields}
            rawChatText={rawChatText}
            onChangeDate={handleChangeDate}
            onBlurDate={handleBlurDate}
            onChangeNotes={handleChangeNotes}
          />

          {/* Section 3: Daftar Baris Item Pesanan */}
          <section aria-labelledby="section-items" className="space-y-4 border-t border-[#EADCCB] pt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3
                id="section-items"
                className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#6F5A4A]"
              >
                Item Pesanan
              </h3>
              <span className="text-[12px] font-bold text-[#6F5A4A]">
                {items.length} baris item · {totalBoxes} box · {totalPcs} pcs
              </span>
            </div>

            <div className="space-y-4">
              {items.map((item, idx) => {
                const productMeta = PRODUCTS[item.product_type] || PRODUCTS.TAKOYAKI;
                const toppingMeta = TOPPING_OPTIONS[item.topping_option] || TOPPING_OPTIONS.OCTOPUS;

                return (
                  <div
                    key={item.localId}
                    data-testid={`order-item-row-${idx}`}
                    className="rounded-[14px] border border-[#EADCCB] bg-[#FFF6EC] p-4 sm:p-5 space-y-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <ProductGlyph productType={item.product_type} size={36} />
                        <div>
                          <p className="font-heading text-[15px] font-semibold text-[#2B1A10]">
                            Item {idx + 1}
                          </p>
                          <p className="text-[12px] text-[#6F5A4A]">
                            {productMeta.label} · {item.pieces_per_box} pcs/box · {toppingMeta.label}
                          </p>
                        </div>
                      </div>

                      {items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item.localId)}
                          aria-label={`Hapus Item ${idx + 1}`}
                          className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-[10px] border border-[#E7B4AE] bg-white text-[#B42318] text-[12px] font-bold hover:bg-[#FDE7E4] transition-colors"
                        >
                          <Icon name="x" size={16} />
                          <span>Hapus</span>
                        </button>
                      )}
                    </div>

                    <ProductAndBoxSelector
                      index={idx}
                      item={item}
                      errors={itemErrors[item.localId] || {}}
                      onChangeProduct={(prod) => handleProductChange(item.localId, prod)}
                      onChangePiecesPerBox={(size) => handlePiecesPerBoxChange(item.localId, size)}
                      onChangeBoxQuantity={(boxes) => handleBoxQuantityChange(item.localId, boxes)}
                      onBlurBoxQuantity={() => handleBlurBoxQuantity(item)}
                    />

                    <ToppingOptionSelector
                      index={idx}
                      item={item}
                      error={itemErrors[item.localId]?.topping_option || ''}
                      onChangeTopping={(top) => handleToppingChange(item.localId, top)}
                    />
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleAddItem}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-[10px] border border-[#EADCCB] bg-white text-[#2B1A10] text-[14px] font-bold hover:bg-[#FFF6EC] transition-colors"
            >
              <Icon name="plus" size={18} />
              <span>Tambah Baris Item</span>
            </button>
          </section>

          {/* Info Note */}
          <div className="flex items-start gap-2.5 rounded-xl bg-[#FFF6EC] border border-[#EADCCB] p-3.5 text-[12px] text-[#6F5A4A]">
            <Icon name="info" size={17} className="mt-0.5 text-[#AE3024]" />
            <p>
              Kode pesanan unik (<code className="font-bold text-[#2B1A10]">SMY-YYYYMMDD-XXXXXX</code>) dibuat
              otomatis setelah pesanan berhasil disimpan. Satu transaksi dapat memuat beberapa kombinasi produk,
              ukuran box, dan topping.
            </p>
          </div>

          {/* Action Footer */}
          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 border-t border-[#EADCCB] pt-5">
            <button
              type="button"
              onClick={handleResetForm}
              className="min-h-[46px] px-5 rounded-[10px] border border-[#EADCCB] bg-white text-[#2B1A10] text-[14px] font-bold hover:bg-[#FFF6EC] transition-colors"
            >
              Reset Formulir
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="min-h-[46px] px-6 inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#AE3024] text-white text-[14px] font-bold hover:bg-[#8F241A] disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            >
              <Icon name="check" size={18} />
              <span>{isSubmitting ? 'Menyimpan...' : 'Simpan Pesanan'}</span>
            </button>
          </div>
        </form>
        </div>

        <div className="lg:sticky lg:top-6">
          <OrderSummaryPreviewCard
            savedOrder={savedOrder}
            customerName={customerName}
            customerWhatsapp={customerWhatsapp}
            fulfillmentDate={fulfillmentDate}
            orderNotes={orderNotes}
            items={items}
          />
        </div>
      </div>
    </AdminShell>
  );
}
