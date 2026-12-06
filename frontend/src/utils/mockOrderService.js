// Simulasi penyimpanan pesanan & generator kode mock SMY-YYYYMMDD-XXXXXX sebelum sambung API nyata (BR-03, BR-04, BR-05).

import { computeQtyPcs } from '../constants/orderDomain';
import { getJakartaTodayIso } from './dateUtils';
import { normalizeWhatsappNumber } from './whatsappUtils';

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function makeMockItem(id, productType, piecesPerBox, boxQuantity, toppingOption) {
  return {
    id,
    product_type: productType,
    pieces_per_box: piecesPerBox,
    box_quantity: boxQuantity,
    qty_pcs: computeQtyPcs(boxQuantity, piecesPerBox),
    topping_option: toppingOption,
  };
}

export const MOCK_ORDERS = [
  {
    id: 'mock-order-1',
    order_code: 'SMY-20261206-K3M9QX',
    customer_name: 'Rina Maharani',
    customer_whatsapp: '081200001201',
    fulfillment_date: '2026-12-06',
    status: 'DIPROSES',
    payment_status: 'BELUM_DIBAYAR',
    source: 'MANUAL',
    notes: 'Tambahkan sumpit 3 pasang.',
    created_at: '2026-12-04T09:12:00+07:00',
    items: [
      makeMockItem('mock-item-101', 'TAKOYAKI', 10, 2, 'OCTOPUS'),
      makeMockItem('mock-item-102', 'OKONOMIYAKI', 1, 1, 'KEJU'),
    ],
  },
  {
    id: 'mock-order-2',
    order_code: 'SMY-20261205-T7B2LD',
    customer_name: 'Budi Santoso',
    customer_whatsapp: '081300002284',
    fulfillment_date: '2026-12-05',
    status: 'DIPROSES',
    payment_status: 'LUNAS',
    source: 'AI_CHAT',
    notes: '',
    created_at: '2026-12-03T19:40:00+07:00',
    items: [makeMockItem('mock-item-201', 'TAKOYAKI', 5, 3, 'CAMPUR')],
  },
  {
    id: 'mock-order-3',
    order_code: 'SMY-20261205-H4N8WP',
    customer_name: 'Dewi Lestari',
    customer_whatsapp: '085700003342',
    fulfillment_date: '2026-12-05',
    status: 'SELESAI',
    payment_status: 'LUNAS',
    source: 'MANUAL',
    notes: 'Saus dipisah.',
    created_at: '2026-12-03T13:05:00+07:00',
    items: [makeMockItem('mock-item-301', 'TAKOYAKI', 15, 1, 'KEJU')],
  },
  {
    id: 'mock-order-4',
    order_code: 'SMY-20261204-C9F5ZR',
    customer_name: 'Agus Pratama',
    customer_whatsapp: '082100004417',
    fulfillment_date: '2026-12-04',
    status: 'DIPROSES',
    payment_status: 'BELUM_DIBAYAR',
    source: 'MANUAL',
    notes: '',
    created_at: '2026-12-02T21:18:00+07:00',
    items: [makeMockItem('mock-item-401', 'OKONOMIYAKI', 1, 4, 'OCTOPUS')],
  },
  {
    id: 'mock-order-5',
    order_code: 'SMY-20261203-Q2V6JA',
    customer_name: 'Siti Nurhaliza',
    customer_whatsapp: '087800005560',
    fulfillment_date: '2026-12-03',
    status: 'DIBATALKAN',
    payment_status: 'BELUM_DIBAYAR',
    source: 'AI_CHAT',
    notes: 'Dibatalkan pelanggan.',
    created_at: '2026-12-01T10:27:00+07:00',
    items: [makeMockItem('mock-item-501', 'TAKOYAKI', 10, 1, 'CAMPUR')],
  },
  {
    id: 'mock-order-6',
    order_code: 'SMY-20261207-M8X1UE',
    customer_name: 'Yoga Aditya',
    customer_whatsapp: '089600006673',
    fulfillment_date: '2026-12-07',
    status: 'DIPROSES',
    payment_status: 'LUNAS',
    source: 'MANUAL',
    notes: '',
    created_at: '2026-12-04T08:02:00+07:00',
    items: [
      makeMockItem('mock-item-601', 'TAKOYAKI', 15, 2, 'OCTOPUS'),
      makeMockItem('mock-item-602', 'TAKOYAKI', 5, 1, 'KEJU'),
    ],
  },
];

export function findMockOrderByCode(orderCode, orders = MOCK_ORDERS) {
  if (!orderCode) return null;
  const target = String(orderCode).trim().toUpperCase();
  return orders.find((o) => String(o.order_code || '').toUpperCase() === target) || null;
}

export function simulateUpdateOrder(orderCode, payload, orders = MOCK_ORDERS) {
  const existing = findMockOrderByCode(orderCode, orders);
  if (!existing) {
    return null;
  }

  const items = Array.isArray(payload?.items)
    ? payload.items.map((item, idx) => ({
        id: existing.items?.[idx]?.id || `mock-item-upd-${idx + 1}`,
        product_type: item.product_type,
        box_quantity: Number(item.box_quantity),
        pieces_per_box: Number(item.pieces_per_box),
        qty_pcs: computeQtyPcs(item.box_quantity, item.pieces_per_box),
        topping_option: item.topping_option,
      }))
    : existing.items;

  return {
    ...existing,
    order_code: existing.order_code,
    status: existing.status,
    payment_status: existing.payment_status,
    customer_name: payload.customer_name,
    customer_whatsapp: payload.customer_whatsapp,
    fulfillment_date: payload.fulfillment_date,
    notes: payload.notes || '',
    items,
    updated_at: new Date().toISOString(),
  };
}

export function generateMockOrderCode(fulfillmentDate = '') {
  const datePartSource =
    typeof fulfillmentDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(fulfillmentDate.trim())
      ? fulfillmentDate.trim()
      : getJakartaTodayIso();
  const yyyymmdd = datePartSource.replace(/-/g, '');

  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
  }
  return `SMY-${yyyymmdd}-${suffix}`;
}

export function simulateCreateOrder(payload) {
  const orderCode = generateMockOrderCode(payload?.fulfillment_date);
  const items = Array.isArray(payload?.items)
    ? payload.items.map((item, idx) => ({
        id: `mock-item-${idx + 1}`,
        product_type: item.product_type,
        box_quantity: Number(item.box_quantity),
        pieces_per_box: Number(item.pieces_per_box),
        qty_pcs: computeQtyPcs(item.box_quantity, item.pieces_per_box),
        topping_option: item.topping_option,
      }))
    : [];

  return {
    id: `mock-order-${Date.now()}`,
    order_code: orderCode,
    status: 'DIPROSES',
    payment_status: 'BELUM_DIBAYAR',
    source: payload?.source || 'MANUAL',
    is_mock: true,
    customer_name: payload.customer_name,
    customer_whatsapp: payload.customer_whatsapp,
    fulfillment_date: payload.fulfillment_date,
    notes: payload.notes || '',
    items,
    created_at: new Date().toISOString(),
  };
}

const VALID_ORDER_STATUSES = ['DIPROSES', 'SELESAI', 'DIBATALKAN'];
const TERMINAL_ORDER_STATUSES = ['SELESAI', 'DIBATALKAN'];

export function buildInitialStatusHistory(order) {
  if (!order) return [];
  if (Array.isArray(order.status_history) && order.status_history.length > 0) {
    return order.status_history;
  }

  const createdAt = order.created_at || new Date().toISOString();
  const entries = [
    {
      id: `log-init-${order.order_code || 'order'}`,
      previous_status: null,
      new_status: 'DIPROSES',
      changed_at: createdAt,
      changed_by: 'Admin Sumoyaki',
      reason: 'Pesanan dicatat ke sistem',
    },
  ];

  if (order.status === 'SELESAI' || order.status === 'DIBATALKAN') {
    entries.push({
      id: `log-final-${order.order_code || 'order'}`,
      previous_status: 'DIPROSES',
      new_status: order.status,
      changed_at: order.updated_at || createdAt,
      changed_by: 'Admin Sumoyaki',
      reason:
        order.status === 'DIBATALKAN'
          ? 'Pesanan dibatalkan'
          : 'Pesanan telah diselesaikan',
    });
  }

  return entries;
}

export function validateOrderStatusTransition(fromStatus, toStatus) {
  if (!VALID_ORDER_STATUSES.includes(toStatus)) {
    return {
      valid: false,
      code: 'INVALID_STATUS_VALUE',
      message: 'Status pesanan tidak valid. Pilih Diproses, Selesai, atau Dibatalkan.',
    };
  }
  if (TERMINAL_ORDER_STATUSES.includes(fromStatus)) {
    return {
      valid: false,
      code: 'TERMINAL_STATUS_LOCKED',
      message: 'Status pesanan sudah final (Selesai atau Dibatalkan) dan tidak dapat diubah lagi.',
    };
  }
  if (fromStatus === toStatus) {
    return {
      valid: false,
      code: 'SAME_STATUS_TRANSITION',
      message: 'Status pesanan sudah berada pada posisi tersebut.',
    };
  }
  if (fromStatus !== 'DIPROSES') {
    return {
      valid: false,
      code: 'INVALID_STATUS_TRANSITION',
      message: 'Transisi status pesanan tidak diizinkan.',
    };
  }
  return { valid: true };
}

export function simulateUpdateOrderStatus(order, toStatus, options = {}) {
  if (!order) {
    return {
      ok: false,
      code: 'ORDER_NOT_FOUND',
      message: 'Pesanan tidak ditemukan.',
    };
  }

  if (options.simulateError) {
    return {
      ok: false,
      code: 'SIMULATED_STATUS_ERROR',
      message: 'Simulasi gagal: server tidak dapat memperbarui status pesanan saat ini. Status sebelumnya tetap dipertahankan.',
    };
  }

  const check = validateOrderStatusTransition(order.status, toStatus);
  if (!check.valid) {
    return {
      ok: false,
      code: check.code,
      message: check.message,
    };
  }

  const nowIso = new Date().toISOString();
  const reasonText = typeof options.reason === 'string' ? options.reason.trim() : '';
  const existingHistory = buildInitialStatusHistory(order);
  const newEntry = {
    id: `log-${Date.now()}`,
    previous_status: order.status,
    new_status: toStatus,
    changed_at: nowIso,
    changed_by: options.changedBy || 'Admin Sumoyaki',
    reason:
      reasonText ||
      (toStatus === 'DIBATALKAN' ? 'Dibatalkan oleh Admin' : 'Pesanan diselesaikan'),
  };

  return {
    ok: true,
    order: {
      ...order,
      status: toStatus,
      updated_at: nowIso,
      last_status_reason: reasonText,
      status_history: [...existingHistory, newEntry],
    },
  };
}

const VALID_PAYMENT_STATUSES = ['BELUM_DIBAYAR', 'LUNAS'];

export function simulateUpdatePaymentStatus(order, nextPaymentStatus, options = {}) {
  if (!order) {
    return {
      ok: false,
      code: 'ORDER_NOT_FOUND',
      message: 'Pesanan tidak ditemukan.',
    };
  }

  if (options.simulateError) {
    return {
      ok: false,
      code: 'SIMULATED_PAYMENT_ERROR',
      message: 'Simulasi gagal: status pembayaran gagal diperbarui. Nilai sebelumnya dipertahankan.',
    };
  }

  if (!VALID_PAYMENT_STATUSES.includes(nextPaymentStatus)) {
    return {
      ok: false,
      code: 'INVALID_PAYMENT_STATUS',
      message: 'Status pembayaran harus Belum Dibayar atau Lunas.',
    };
  }

  return {
    ok: true,
    order: {
      ...order,
      payment_status: nextPaymentStatus,
      updated_at: new Date().toISOString(),
    },
  };
}

export function verifyMockOrderTracking(orderCode, customerWhatsapp, orders = MOCK_ORDERS) {
  const normalizedCode = typeof orderCode === 'string' ? orderCode.trim().toUpperCase() : '';
  const normalizedWa = normalizeWhatsappNumber(customerWhatsapp);

  const matched = orders.find(
    (order) =>
      String(order.order_code || '').toUpperCase() === normalizedCode &&
      normalizeWhatsappNumber(order.customer_whatsapp) === normalizedWa
  );

  if (!matched) {
    return {
      ok: false,
      code: 'TRACKING_VERIFICATION_FAILED',
      message: 'Kode pesanan atau nomor WhatsApp tidak cocok. Periksa kembali data Anda dan coba lagi.',
    };
  }

  return {
    ok: true,
    order: {
      order_code: matched.order_code,
      customer_name: matched.customer_name,
      fulfillment_date: matched.fulfillment_date,
      status: matched.status,
      payment_status: matched.payment_status,
      notes: matched.notes || '',
      items: matched.items || [],
    },
  };
}
