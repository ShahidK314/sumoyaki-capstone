import { normalizeWhatsappNumber } from '../utils/whatsapp.js';
import { ServiceUnavailableError, isDatabaseUnavailableError } from './orderService.js';

export const GENERIC_TRACKING_FAILURE_MESSAGE =
  'Kode pesanan atau nomor WhatsApp tidak cocok.';

export class TrackingVerificationError extends Error {
  constructor(message = GENERIC_TRACKING_FAILURE_MESSAGE) {
    super(message);
    this.name = 'TrackingVerificationError';
    this.statusCode = 401;
    this.code = 'TRACKING_VERIFICATION_FAILED';
  }
}

export function maskCustomerName(name) {
  if (typeof name !== 'string') return 'Pelanggan';
  const trimmed = name.trim();
  if (!trimmed) return 'Pelanggan';
  const parts = trimmed.split(/\s+/);
  return parts
    .map((part, idx) => {
      if (idx === 0 && part.length > 2) {
        return `${part.slice(0, 2)}${'*'.repeat(Math.min(part.length - 2, 3))}`;
      }
      if (part.length <= 1) return '*';
      return `${part[0]}${'*'.repeat(Math.min(part.length - 1, 3))}`;
    })
    .join(' ');
}

function formatFulfillmentDate(value) {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === 'string') return value.slice(0, 10);
  return null;
}

export function serializeTrackedOrder(order) {
  return {
    order_code: order.order_code,
    customer_name: maskCustomerName(order.customer_name),
    status: order.status,
    payment_status: order.payment_status,
    fulfillment_date: formatFulfillmentDate(order.fulfillment_date),
    items: (order.items || []).map((item) => ({
      product_type: item.product_type,
      box_quantity: item.box_quantity,
      pieces_per_box: item.pieces_per_box,
      topping_option: item.topping_option,
    })),
  };
}

/**
 * Mengambil record pesanan baca-saja dari database berdasarkan order_code.
 * Hanya memilih kolom yang dibutuhkan untuk verifikasi dan tampilan pelanggan (tanpa operasi tulis).
 */
export async function fetchReadOnlyOrderRecord(db, orderCode) {
  if (!db || !db.order || typeof db.order.findUnique !== 'function') {
    throw new ServiceUnavailableError();
  }

  const normalizedCode = String(orderCode || '').trim().toUpperCase();
  if (!normalizedCode) {
    return null;
  }

  try {
    return await db.order.findUnique({
      where: { order_code: normalizedCode },
      select: {
        order_code: true,
        customer_name: true,
        customer_whatsapp: true,
        status: true,
        payment_status: true,
        fulfillment_date: true,
        items: {
          orderBy: { id: 'asc' },
          select: {
            product_type: true,
            box_quantity: true,
            pieces_per_box: true,
            topping_option: true,
          },
        },
      },
    });
  } catch (err) {
    if (isDatabaseUnavailableError(err)) {
      throw new ServiceUnavailableError();
    }
    throw err;
  }
}

/**
 * Mengembalikan detail pesanan baca-saja yang sudah disanitasi untuk pelanggan.
 */
export async function getReadOnlyOrderDetail(db, orderCode) {
  const order = await fetchReadOnlyOrderRecord(db, orderCode);
  return order ? serializeTrackedOrder(order) : null;
}

/**
 * Memverifikasi kode pesanan dan nomor WhatsApp secara baca-saja (API-10).
 * Seluruh kegagalan verifikasi mengembalikan 401 TRACKING_VERIFICATION_FAILED yang identik.
 */
export async function verifyOrderTracking(db, { orderCode, customerWhatsapp }) {
  const normalizedCode = String(orderCode || '').trim().toUpperCase();
  const normalizedWhatsapp = normalizeWhatsappNumber(customerWhatsapp);

  if (!normalizedCode || !normalizedWhatsapp) {
    throw new TrackingVerificationError();
  }

  const order = await fetchReadOnlyOrderRecord(db, normalizedCode);
  if (!order) {
    throw new TrackingVerificationError();
  }

  const storedWhatsapp = normalizeWhatsappNumber(order.customer_whatsapp || '');
  if (!storedWhatsapp || storedWhatsapp !== normalizedWhatsapp) {
    throw new TrackingVerificationError();
  }

  return serializeTrackedOrder(order);
}
