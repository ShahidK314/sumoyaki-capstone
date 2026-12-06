import { executeWithUniqueOrderCode } from './orderCodeService.js';

export class ServiceUnavailableError extends Error {
  constructor(message = 'Layanan database sementara tidak tersedia. Silakan coba lagi.') {
    super(message);
    this.name = 'ServiceUnavailableError';
    this.statusCode = 503;
    this.code = 'SERVICE_UNAVAILABLE';
  }
}

export function isDatabaseUnavailableError(err) {
  if (!err) return false;
  return (
    err.code === 'P1001' ||
    err.code === 'P1002' ||
    err.code === 'ECONNREFUSED' ||
    err.code === 'ETIMEDOUT'
  );
}

/**
 * Shared transactional order creation service (FS-15).
 * Used by both manual creation (API-04, source = MANUAL) and AI draft confirmation (API-14, source = AI).
 */
export async function createOrder(
  db,
  { payload, source = 'MANUAL', adminId = null, maxCodeAttempts = 5 }
) {
  if (!db || typeof db.$transaction !== 'function') {
    throw new ServiceUnavailableError();
  }

  const normalizedSource = source === 'AI' ? 'AI' : 'MANUAL';
  const fulfillmentDateIso = payload.fulfillment_date;
  const fulfillmentDateObj = new Date(`${fulfillmentDateIso}T00:00:00.000Z`);

  try {
    return await executeWithUniqueOrderCode({
      fulfillmentDate: fulfillmentDateIso,
      maxAttempts: maxCodeAttempts,
      createWithCode: async (orderCode) =>
        db.$transaction(
          async (tx) => {
            const order = await tx.order.create({
              data: {
                order_code: orderCode,
                customer_name: payload.customer_name,
                customer_whatsapp: payload.customer_whatsapp,
                status: 'DIPROSES',
                payment_status: 'BELUM_DIBAYAR',
                fulfillment_date: fulfillmentDateObj,
                source: normalizedSource,
                notes: payload.notes || null,
                created_by_admin_id: adminId || null,
              },
            });

            const createdItems = [];
            for (const item of payload.items) {
              const createdItem = await tx.orderItem.create({
                data: {
                  order_id: order.id,
                  product_type: item.product_type,
                  box_quantity: item.box_quantity,
                  pieces_per_box: item.pieces_per_box,
                  topping_option: item.topping_option,
                  notes: item.notes || null,
                },
              });
              createdItems.push(createdItem);
            }

            await tx.orderStatusLog.create({
              data: {
                order_id: order.id,
                previous_status: null,
                new_status: 'DIPROSES',
                changed_by_admin_id: adminId || null,
                notes:
                  normalizedSource === 'AI'
                    ? 'Pesanan dibuat dari konfirmasi draft AI'
                    : 'Pesanan dicatat manual',
              },
            });

            return {
              id: order.id,
              order_code: order.order_code,
              status: order.status,
              payment_status: order.payment_status,
              customer_name: order.customer_name,
              fulfillment_date: fulfillmentDateIso,
              source: order.source,
              created_at:
                order.created_at instanceof Date
                  ? order.created_at.toISOString()
                  : order.created_at || new Date().toISOString(),
              items: createdItems.map((it) => ({
                id: it.id,
                product_type: it.product_type,
                box_quantity: it.box_quantity,
                pieces_per_box: it.pieces_per_box,
                qty_pcs: it.box_quantity * it.pieces_per_box,
                topping_option: it.topping_option,
              })),
            };
          },
          { maxWait: 5000, timeout: 10000 }
        ),
    });
  } catch (err) {
    if (isDatabaseUnavailableError(err)) {
      throw new ServiceUnavailableError();
    }
    throw err;
  }
}

export async function getOrderById(db, orderId) {
  if (!db || !db.order || typeof db.order.findUnique !== 'function') {
    throw new ServiceUnavailableError();
  }

  const order = await db.order.findUnique({
    where: { id: orderId },
    include: {
      items: true,
      status_logs: true,
    },
  });

  if (!order) return null;

  return {
    id: order.id,
    order_code: order.order_code,
    customer_name: order.customer_name,
    customer_whatsapp: order.customer_whatsapp,
    status: order.status,
    payment_status: order.payment_status,
    fulfillment_date:
      order.fulfillment_date instanceof Date
        ? order.fulfillment_date.toISOString().slice(0, 10)
        : order.fulfillment_date,
    source: order.source,
    notes: order.notes || null,
    items: (order.items || []).map((it) => ({
      id: it.id,
      product_type: it.product_type,
      box_quantity: it.box_quantity,
      pieces_per_box: it.pieces_per_box,
      qty_pcs: it.box_quantity * it.pieces_per_box,
      topping_option: it.topping_option,
    })),
    status_logs: (order.status_logs || []).map((log) => ({
      previous_status: log.previous_status,
      new_status: log.new_status,
      changed_at:
        log.changed_at instanceof Date ? log.changed_at.toISOString() : log.changed_at,
    })),
  };
}
