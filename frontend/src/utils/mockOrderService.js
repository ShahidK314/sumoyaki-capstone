// Simulasi penyimpanan pesanan & generator kode mock SMY-YYYYMMDD-XXXXXX sebelum sambung API nyata (BR-03, BR-04, BR-05).

import { computeQtyPcs } from '../constants/orderDomain';
import { getJakartaTodayIso } from './dateUtils';

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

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
    source: 'MANUAL',
    is_mock: true,
    customer_name: payload.customer_name,
    customer_whatsapp: payload.customer_whatsapp,
    fulfillment_date: payload.fulfillment_date,
    notes: payload.notes || '',
    items,
    created_at: new Date().toISOString(),
  };
}
