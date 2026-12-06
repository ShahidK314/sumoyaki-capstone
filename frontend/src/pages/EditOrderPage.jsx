import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AdminShell from '../components/layout/AdminShell';
import CustomerIdentityFields from '../components/orders/CustomerIdentityFields';
import FulfillmentDateField from '../components/orders/FulfillmentDateField';
import ProductAndBoxSelector from '../components/orders/ProductAndBoxSelector';
import ToppingOptionSelector from '../components/orders/ToppingOptionSelector';
import FormErrorBanner from '../components/orders/FormErrorBanner';
import OrderSummaryPreviewCard from '../components/orders/OrderSummaryPreviewCard';
import { Icon } from '../components/icons/SumoyakiIcons';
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
import {
  MOCK_ORDERS,
  findMockOrderByCode,
  simulateUpdateOrder,
} from '../utils/mockOrderService';
import {
  PRODUCTS,
  createEmptyOrderItem,
  validateOrderItem,
  buildOrderItemPayload,
} from '../constants/orderDomain';

function mapOrderToFormItems(order) {
  if (!Array.isArray(order?.items) || order.items.length === 0) {
    return [createEmptyOrderItem(1)];
  }
  return order.items.map((it, idx) => ({
    localId: it.id || `edit-item-${idx + 1}`,
    product_type: it.product_type || 'TAKOYAKI',
    pieces_per_box: Number(it.pieces_per_box) || 10,
    box_quantity: Number(it.box_quantity) || 1,
    topping_option: it.topping_option || 'OCTOPUS',
    notes: it.notes || '',
  }));
}

function EditOrderForm({ existingOrder, orders, onUpdateOrder }) {
  const [customerName, setCustomerName] = useState(existingOrder.customer_name || '');
  const [customerWhatsapp, setCustomerWhatsapp] = useState(existingOrder.customer_whatsapp || '');
  const [fulfillmentDate, setFulfillmentDate] = useState(existingOrder.fulfillment_date || '');
  const [orderNotes, setOrderNotes] = useState(existingOrder.notes || '');
  const [items, setItems] = useState(() => mapOrderToFormItems(existingOrder));
  const [fieldErrors, setFieldErrors] = useState({});
  const [itemErrors, setItemErrors] = useState({});
  const [touchedFields, setTouchedFields] = useState({});
  const [bannerState, setBannerState] = useState({
    title: '',
    message: '',
    summaryList: [],
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [updatedOrder, setUpdatedOrder] = useState(null);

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

  const handleBlurField = (field) => {
    setTouchedFields((prev) => ({ ...prev, [field]: true }));
    if (field === 'customer_name') {
      setFieldErrors((prev) => ({ ...prev, customer_name: validateCustomerName(customerName) }));
    } else if (field === 'customer_whatsapp') {
      setFieldErrors((prev) => ({
        ...prev,
        customer_whatsapp: validateCustomerWhatsapp(customerWhatsapp),
      }));
    } else if (field === 'fulfillment_date') {
      setFieldErrors((prev) => ({
        ...prev,
        fulfillment_date: validateFulfillmentDate(fulfillmentDate),
      }));
    } else if (field === 'notes') {
      setFieldErrors((prev) => ({ ...prev, notes: validateOrderNotes(orderNotes) }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validation = validateFullOrderForm({
      customerName,
      customerWhatsapp,
      fulfillmentDate,
      notes: orderNotes,
      items,
    });

    setTouchedFields({
      customer_name: true,
      customer_whatsapp: true,
      fulfillment_date: true,
      notes: true,
    });

    if (!validation.isValid) {
      setFieldErrors(validation.fieldErrors);
      setItemErrors(validation.itemErrors);
      setBannerState({
        title: 'Periksa kembali isian formulir ubah pesanan',
        message: 'Beberapa kolom masih perlu dilengkapi atau diperbaiki sebelum disimpan.',
        summaryList: validation.summaryList,
      });
      return;
    }

    setFieldErrors({});
    setItemErrors({});
    setBannerState({ title: '', message: '', summaryList: [] });
    setIsSubmitting(true);

    const payload = {
      customer_name: customerName.trim(),
      customer_whatsapp: normalizeWhatsappNumber(customerWhatsapp),
      fulfillment_date: fulfillmentDate.trim(),
      notes: orderNotes.trim() || undefined,
      items: items.map(buildOrderItemPayload),
    };

    try {
      const result = onUpdateOrder
        ? await onUpdateOrder(existingOrder.order_code, payload)
        : simulateUpdateOrder(existingOrder.order_code, payload, orders);

      setUpdatedOrder(result);
    } catch (error) {
      const mapped = mapApiErrorToFormState(error);
      setFieldErrors(mapped.fieldErrors);
      setBannerState({
        title: mapped.bannerTitle,
        message: mapped.bannerMessage,
        summaryList: mapped.summaryList,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={`/admin/orders/${existingOrder.order_code}`}
          className="inline-flex items-center gap-2 min-h-[40px] px-3.5 rounded-xl border border-[#EADCCB] bg-white hover:bg-[#FFF8F0] text-[13px] font-bold text-[#2B1A10] transition-colors"
        >
          <Icon name="chevL" size={16} />
          <span>Kembali ke Detail Pesanan</span>
        </Link>

        <span className="inline-flex items-center gap-2 rounded-xl border border-[#EADCCB] bg-[#FFF8F0] px-3.5 py-2 text-[13px] font-bold text-[#2B1A10]">
          <span>Kode Tetap:</span>
          <span>{existingOrder.order_code}</span>
        </span>
      </div>

      {updatedOrder && (
        <div
          role="status"
          data-testid="edit-order-success"
          className="rounded-2xl border border-[#B8DEC0] bg-[#E3F2E1] p-4 sm:p-5 text-[#215730] space-y-3"
        >
          <div className="flex items-start gap-3">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#2F6B3F] text-white">
              <Icon name="check" size={18} />
            </span>
            <div className="space-y-1">
              <p className="font-heading text-[16px] font-semibold">
                Perubahan pesanan {updatedOrder.order_code} berhasil disimpan
              </p>
              <p className="text-[13px]">
                Data pesanan untuk <strong>{updatedOrder.customer_name}</strong> diperbarui tanpa mengubah kode pesanan.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to={`/admin/orders/${updatedOrder.order_code}`}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl bg-[#2F6B3F] text-white text-[13px] font-bold"
            >
              Lihat Detail Pesanan
            </Link>
            <Link
              to="/admin/orders"
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl border border-[#96C7A0] bg-white text-[#215730] text-[13px] font-bold"
            >
              Ke Daftar Pesanan
            </Link>
          </div>
        </div>
      )}

      <FormErrorBanner
        title={bannerState.title}
        message={bannerState.message}
        summaryList={bannerState.summaryList}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <form onSubmit={handleSubmit} noValidate className="lg:col-span-2 space-y-5">
          <section className="rounded-2xl border border-[#EADCCB] bg-white p-5 space-y-4">
            <div>
              <h2 className="font-heading text-[17px] font-semibold text-[#2B1A10]">
                Identitas Pelanggan
              </h2>
              <p className="text-[13px] text-[#6F5A4A]">
                Status pesanan dan status pembayaran tidak diubah melalui halaman ini.
              </p>
            </div>

            <CustomerIdentityFields
              customerName={customerName}
              customerWhatsapp={customerWhatsapp}
              nameError={fieldErrors.customer_name || ''}
              whatsappError={fieldErrors.customer_whatsapp || ''}
              onChangeName={(val) => {
                setCustomerName(val);
                if (touchedFields.customer_name) {
                  setFieldErrors((prev) => ({
                    ...prev,
                    customer_name: validateCustomerName(val),
                  }));
                }
              }}
              onChangeWhatsapp={(val) => {
                setCustomerWhatsapp(val);
                if (touchedFields.customer_whatsapp) {
                  setFieldErrors((prev) => ({
                    ...prev,
                    customer_whatsapp: validateCustomerWhatsapp(val),
                  }));
                }
              }}
              onBlurName={() => handleBlurField('customer_name')}
              onBlurWhatsapp={() => handleBlurField('customer_whatsapp')}
            />
          </section>

          <section className="rounded-2xl border border-[#EADCCB] bg-white p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-heading text-[17px] font-semibold text-[#2B1A10]">
                  Daftar Item Pesanan
                </h2>
                <p className="text-[13px] text-[#6F5A4A]">
                  Takoyaki 5/10/15 pcs per box, Okonomiyaki 1 pcs per box.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setItems((prev) => [...prev, createEmptyOrderItem(prev.length + 1)])
                }
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-xl border border-[#EADCCB] bg-[#FFF8F0] hover:bg-[#FFF1E0] text-[13px] font-bold text-[#2B1A10]"
              >
                <Icon name="plus" size={16} />
                <span>Tambah Baris Item</span>
              </button>
            </div>

            <div className="space-y-4">
              {items.map((item, idx) => (
                <div
                  key={item.localId}
                  data-testid={`edit-item-row-${idx}`}
                  className="rounded-2xl border border-[#EADCCB] bg-[#FFFDF9] p-4 space-y-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-bold text-[#2B1A10]">Item {idx + 1}</span>
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setItems((prev) => prev.filter((it) => it.localId !== item.localId))
                        }
                        aria-label={`Hapus Item ${idx + 1}`}
                        className="inline-flex items-center gap-1 text-[12px] font-bold text-[#B42318] hover:underline"
                      >
                        <Icon name="x" size={14} />
                        <span>Hapus</span>
                      </button>
                    )}
                  </div>

                  <ProductAndBoxSelector
                    item={item}
                    index={idx}
                    errors={itemErrors[item.localId] || {}}
                    onChangeProduct={(nextProduct) =>
                      handleProductChange(item.localId, nextProduct)
                    }
                    onChangePiecesPerBox={(nextSize) =>
                      updateItemField(item.localId, { pieces_per_box: nextSize })
                    }
                    onChangeBoxQuantity={(nextBoxes) =>
                      updateItemField(item.localId, { box_quantity: nextBoxes })
                    }
                  />

                  <ToppingOptionSelector
                    item={item}
                    index={idx}
                    error={itemErrors[item.localId]?.topping_option}
                    onChangeTopping={(nextTopping) =>
                      updateItemField(item.localId, { topping_option: nextTopping })
                    }
                  />
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-[#EADCCB] bg-white p-5 space-y-4">
            <FulfillmentDateField
              fulfillmentDate={fulfillmentDate}
              orderNotes={orderNotes}
              dateError={fieldErrors.fulfillment_date || ''}
              notesError={fieldErrors.notes || ''}
              onChangeDate={(val) => {
                setFulfillmentDate(val);
                if (touchedFields.fulfillment_date) {
                  setFieldErrors((prev) => ({
                    ...prev,
                    fulfillment_date: validateFulfillmentDate(val),
                  }));
                }
              }}
              onBlurDate={() => handleBlurField('fulfillment_date')}
              onChangeNotes={(val) => {
                setOrderNotes(val);
                if (touchedFields.notes) {
                  setFieldErrors((prev) => ({
                    ...prev,
                    notes: validateOrderNotes(val),
                  }));
                }
              }}
            />
          </section>

          <div className="flex flex-wrap items-center justify-end gap-3">
            <Link
              to={`/admin/orders/${existingOrder.order_code}`}
              className="inline-flex items-center justify-center min-h-[46px] px-5 rounded-xl border border-[#EADCCB] bg-white hover:bg-[#FFF8F0] text-[14px] font-bold text-[#2B1A10]"
            >
              Batal
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 rounded-xl bg-[#AE3024] hover:bg-[#8F241A] disabled:opacity-60 text-[#F9CB4B] text-[14px] font-bold transition-colors"
            >
              <Icon name="check" size={18} />
              <span>{isSubmitting ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
            </button>
          </div>
        </form>

        <div className="lg:sticky lg:top-6">
          <OrderSummaryPreviewCard
            savedOrder={updatedOrder}
            customerName={customerName}
            customerWhatsapp={customerWhatsapp}
            fulfillmentDate={fulfillmentDate}
            orderNotes={orderNotes}
            items={items}
          />
        </div>
      </div>
    </div>
  );
}

export default function EditOrderPage({ orders = MOCK_ORDERS, onUpdateOrder = null }) {
  const { orderCode } = useParams();
  const existingOrder = findMockOrderByCode(orderCode, orders);

  if (!existingOrder) {
    return (
      <AdminShell title="Ubah Pesanan" subtitle="Data pesanan tidak ditemukan.">
        <div
          role="status"
          className="rounded-2xl border border-[#EADCCB] bg-white p-8 text-center space-y-3"
        >
          <h2 className="font-heading text-[18px] font-semibold text-[#2B1A10]">
            Pesanan tidak ditemukan
          </h2>
          <p className="text-[14px] text-[#6F5A4A]">
            Kode pesanan <span className="font-bold">{orderCode}</span> tidak tersedia.
          </p>
          <Link
            to="/admin/orders"
            className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl bg-[#AE3024] text-[#F9CB4B] text-[14px] font-bold"
          >
            Kembali ke Daftar Pesanan
          </Link>
        </div>
      </AdminShell>
    );
  }

  if (existingOrder.status !== 'DIPROSES') {
    return (
      <AdminShell
        title={`Ubah Pesanan · ${existingOrder.order_code}`}
        subtitle="Pesanan dengan status final tidak dapat diubah."
      >
        <div
          role="status"
          className="rounded-2xl border border-[#EADCCB] bg-white p-8 text-center space-y-3"
        >
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF6EC] border border-[#EADCCB] text-[#AE3024]">
            <Icon name="lock" size={24} />
          </div>
          <h2 className="font-heading text-[18px] font-semibold text-[#2B1A10]">
            Pesanan berstatus final tidak dapat diubah
          </h2>
          <p className="text-[14px] text-[#6F5A4A] max-w-md mx-auto">
            Pesanan {existingOrder.order_code} sudah berstatus {existingOrder.status} sehingga datanya terkunci.
          </p>
          <Link
            to={`/admin/orders/${existingOrder.order_code}`}
            className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl bg-[#AE3024] text-[#F9CB4B] text-[14px] font-bold"
          >
            Kembali ke Detail Pesanan
          </Link>
        </div>
      </AdminShell>
    );
  }

  return (
    <AdminShell
      title={`Ubah Pesanan · ${existingOrder.order_code}`}
      subtitle="Perbaiki data pelanggan, item, atau jadwal pemenuhan tanpa membuat kode pesanan baru."
    >
      <EditOrderForm
        key={existingOrder.order_code}
        existingOrder={existingOrder}
        orders={orders}
        onUpdateOrder={onUpdateOrder}
      />
    </AdminShell>
  );
}
