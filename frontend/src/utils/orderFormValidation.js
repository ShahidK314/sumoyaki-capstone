// Validasi lengkap formulir Catat Pesanan & pemetaan error API backend (FS-14, AC-17, NFR-13, DP-09).

import { validateCustomerName, validateCustomerWhatsapp } from './whatsappUtils';
import { validateFulfillmentDate } from './dateUtils';
import { validateOrderItem } from '../constants/orderDomain';

const SAFE_API_MESSAGES = {
  ORDER_LOCKED: 'Pesanan yang sudah dibatalkan atau berstatus final tidak dapat diubah.',
  UNAUTHENTICATED: 'Sesi Admin telah berakhir. Silakan masuk kembali untuk melanjutkan pencatatan pesanan.',
  ORDER_CODE_CONFLICT: 'Pembuatan kode pesanan sedang sibuk. Silakan tekan Simpan Pesanan sekali lagi.',
  SERVICE_UNAVAILABLE: 'Layanan penyimpanan sementara tidak tersedia. Periksa koneksi lalu coba beberapa saat lagi.',
  INTERNAL_ERROR: 'Terjadi kendala saat memproses pesanan di server. Data isian Anda tetap aman, silakan coba lagi.',
  NETWORK_ERROR: 'Tidak dapat terhubung ke server. Pastikan koneksi internet aktif lalu coba kembali.',
};

export function validateOrderNotes(rawNotes) {
  if (typeof rawNotes === 'string' && rawNotes.length > 500) {
    return 'Catatan pesanan maksimal 500 karakter.';
  }
  return '';
}

export function validateFullOrderForm({
  customerName,
  customerWhatsapp,
  fulfillmentDate,
  orderNotes = '',
  items = [],
}) {
  const fieldErrors = {};
  const itemErrors = {};
  const summaryList = [];

  const nameErr = validateCustomerName(customerName);
  if (nameErr) {
    fieldErrors.customer_name = nameErr;
    summaryList.push(nameErr);
  }

  const waErr = validateCustomerWhatsapp(customerWhatsapp);
  if (waErr) {
    fieldErrors.customer_whatsapp = waErr;
    summaryList.push(waErr);
  }

  const dateErr = validateFulfillmentDate(fulfillmentDate);
  if (dateErr) {
    fieldErrors.fulfillment_date = dateErr;
    summaryList.push(dateErr);
  }

  const notesErr = validateOrderNotes(orderNotes);
  if (notesErr) {
    fieldErrors.notes = notesErr;
    summaryList.push(notesErr);
  }

  if (!Array.isArray(items) || items.length === 0) {
    fieldErrors.items = 'Pesanan wajib memiliki minimal satu baris item.';
    summaryList.push(fieldErrors.items);
  } else {
    items.forEach((item, index) => {
      const errs = validateOrderItem(item);
      if (Object.keys(errs).length > 0) {
        itemErrors[item.localId] = errs;
        Object.values(errs).forEach((msg) => {
          summaryList.push(`Item ${index + 1}: ${msg}`);
        });
      }
    });
  }

  const isValid =
    Object.keys(fieldErrors).length === 0 && Object.keys(itemErrors).length === 0;

  return {
    isValid,
    fieldErrors,
    itemErrors,
    summaryList,
  };
}

export function mapApiErrorToFormState(errPayload, items = []) {
  const fieldErrors = {};
  const itemErrors = {};
  const summaryList = [];

  const apiErr = errPayload?.response?.data?.error || errPayload?.error || null;
  const code = apiErr?.code || (errPayload?.code === 'ERR_NETWORK' ? 'NETWORK_ERROR' : 'INTERNAL_ERROR');

  if (code === 'VALIDATION_ERROR' && Array.isArray(apiErr?.details)) {
    apiErr.details.forEach((detail) => {
      const field = typeof detail?.field === 'string' ? detail.field : '';
      const message =
        typeof detail?.message === 'string' && detail.message.trim()
          ? detail.message.trim()
          : 'Isian pada kolom ini belum sesuai aturan.';

      const itemMatch = field.match(/^items(?:\[(\d+)\]|\.(\d+))\.([a-zA-Z_]+)$/);
      if (itemMatch) {
        const idx = Number(itemMatch[1] ?? itemMatch[2]);
        const subField = itemMatch[3];
        const targetItem = items[idx];
        if (targetItem) {
          itemErrors[targetItem.localId] = {
            ...(itemErrors[targetItem.localId] || {}),
            [subField]: message,
          };
          summaryList.push(`Item ${idx + 1}: ${message}`);
          return;
        }
      }

      if (['customer_name', 'customer_whatsapp', 'fulfillment_date', 'notes', 'items'].includes(field)) {
        fieldErrors[field] = message;
      }
      summaryList.push(message);
    });

    return {
      bannerTitle: 'Periksa kembali kolom yang ditandai',
      bannerMessage:
        apiErr.message && !/stack|prisma|sql|exception/i.test(apiErr.message)
          ? apiErr.message
          : 'Beberapa data pesanan belum valid. Mohon perbaiki kolom bertanda merah.',
      fieldErrors,
      itemErrors,
      summaryList,
    };
  }

  // Pesan aman tanpa membocorkan stack trace atau data pribadi (NFR-13, DP-09)
  const safeMessage =
    SAFE_API_MESSAGES[code] ||
    (apiErr?.message && !/stack|prisma|sql|syntax|at\s+\w+/i.test(apiErr.message)
      ? apiErr.message
      : SAFE_API_MESSAGES.INTERNAL_ERROR);

  return {
    bannerTitle: 'Gagal menyimpan pesanan',
    bannerMessage: safeMessage,
    fieldErrors,
    itemErrors,
    summaryList,
  };
}
