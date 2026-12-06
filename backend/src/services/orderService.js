import { executeWithUniqueOrderCode } from './orderCodeService.js';

export class ServiceUnavailableError extends Error {
  constructor(message = 'Layanan database sementara tidak tersedia. Silakan coba lagi.') {
    super(message);
    this.name = 'ServiceUnavailableError';
    this.statusCode = 503;
    this.code = 'SERVICE_UNAVAILABLE';
  }
}

export class OrderNotFoundError extends Error {
  constructor(message = 'Pesanan tidak ditemukan.') {
    super(message);
    this.name = 'OrderNotFoundError';
    this.statusCode = 404;
    this.code = 'ORDER_NOT_FOUND';
  }
}

export class OrderLockedError extends Error {
  constructor(message = 'Pesanan yang sudah dibatalkan tidak dapat diubah.') {
    super(message);
    this.name = 'OrderLockedError';
    this.statusCode = 409;
    this.code = 'ORDER_LOCKED';
  }
}

export class InvalidStatusTransitionError extends Error {
  constructor(message = 'Transisi status pesanan tidak diizinkan.') {
    super(message);
    this.name = 'InvalidStatusTransitionError';
    this.statusCode = 409;
    this.code = 'INVALID_STATUS_TRANSITION';
  }
}

const ALLOWED_STATUS_TRANSITIONS = {
  DIPROSES: ['SELESAI', 'DIBATALKAN'],
  SELESAI: [],
  DIBATALKAN: [],
};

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

function formatStatusLogs(logs = []) {
  return [...logs]
    .sort((a, b) => {
      const at = a.changed_at ? new Date(a.changed_at).getTime() : 0;
      const bt = b.changed_at ? new Date(b.changed_at).getTime() : 0;
      return at - bt;
    })
    .map((log) => ({
      ...(log.id ? { id: log.id } : {}),
      previous_status: log.previous_status ?? null,
      new_status: log.new_status,
      changed_at:
        log.changed_at instanceof Date ? log.changed_at.toISOString() : log.changed_at,
      changed_by: log.changed_by_admin?.name || log.changed_by || null,
      notes: log.notes || null,
      reason: log.notes || log.reason || null,
    }));
}

function formatOrderDetail(order) {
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
    status_logs: formatStatusLogs(order.status_logs || []),
  };
}

const ORDER_DETAIL_INCLUDE = {
  items: true,
  status_logs: {
    orderBy: { changed_at: 'asc' },
    include: {
      changed_by_admin: {
        select: { id: true, name: true },
      },
    },
  },
};

export async function getOrderById(db, orderId) {
  if (!db || !db.order || typeof db.order.findUnique !== 'function') {
    throw new ServiceUnavailableError();
  }

  let order;
  try {
    order = await db.order.findUnique({
      where: { id: orderId },
      include: ORDER_DETAIL_INCLUDE,
    });
  } catch (err) {
    if (err?.code === 'P2023' || err?.code === 'P2025') {
      return null;
    }
    if (isDatabaseUnavailableError(err)) {
      throw new ServiceUnavailableError();
    }
    throw err;
  }

  if (!order) return null;

  return formatOrderDetail(order);
}

/**
 * Get chronological order status logs without exposing customer PII.
 */
export async function getOrderStatusLogs(db, orderId) {
  if (!db || !db.order || typeof db.order.findUnique !== 'function') {
    throw new ServiceUnavailableError();
  }

  let order;
  try {
    order = await db.order.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        status_logs: {
          orderBy: { changed_at: 'asc' },
          include: {
            changed_by_admin: {
              select: { id: true, name: true },
            },
          },
        },
      },
    });
  } catch (err) {
    if (err?.code === 'P2023' || err?.code === 'P2025') {
      throw new OrderNotFoundError();
    }
    if (isDatabaseUnavailableError(err)) {
      throw new ServiceUnavailableError();
    }
    throw err;
  }

  if (!order) {
    throw new OrderNotFoundError();
  }

  return formatStatusLogs(order.status_logs || []);
}

/**
 * Update editable order fields without changing order_code, status, or payment_status (API-07).
 */
export async function updateOrder(db, orderId, payload = {}) {
  if (!db || !db.order || typeof db.order.findUnique !== 'function' || typeof db.$transaction !== 'function') {
    throw new ServiceUnavailableError();
  }

  let existing;
  try {
    existing = await db.order.findUnique({ where: { id: orderId } });
  } catch (err) {
    if (err?.code === 'P2023' || err?.code === 'P2025') {
      throw new OrderNotFoundError();
    }
    if (isDatabaseUnavailableError(err)) {
      throw new ServiceUnavailableError();
    }
    throw err;
  }

  if (!existing) {
    throw new OrderNotFoundError();
  }

  if (existing.status === 'DIBATALKAN') {
    throw new OrderLockedError();
  }

  const updateData = {};
  if (payload.customer_name !== undefined) {
    updateData.customer_name = payload.customer_name;
  }
  if (payload.customer_whatsapp !== undefined) {
    updateData.customer_whatsapp = payload.customer_whatsapp;
  }
  if (payload.fulfillment_date !== undefined) {
    updateData.fulfillment_date = new Date(`${payload.fulfillment_date}T00:00:00.000Z`);
  }
  if (payload.notes !== undefined) {
    updateData.notes = payload.notes || null;
  }

  try {
    const updated = await db.$transaction(
      async (tx) => {
        if (Object.keys(updateData).length > 0) {
          await tx.order.update({
            where: { id: orderId },
            data: updateData,
          });
        }

        if (Array.isArray(payload.items)) {
          await tx.orderItem.deleteMany({ where: { order_id: orderId } });
          for (const item of payload.items) {
            await tx.orderItem.create({
              data: {
                order_id: orderId,
                product_type: item.product_type,
                box_quantity: item.box_quantity,
                pieces_per_box: item.pieces_per_box,
                topping_option: item.topping_option,
                notes: item.notes || null,
              },
            });
          }
        }

        return tx.order.findUnique({
          where: { id: orderId },
          include: ORDER_DETAIL_INCLUDE,
        });
      },
      { maxWait: 5000, timeout: 10000 }
    );

    if (!updated) {
      throw new OrderNotFoundError();
    }

    return formatOrderDetail(updated);
  } catch (err) {
    if (err instanceof OrderNotFoundError || err instanceof OrderLockedError) {
      throw err;
    }
    if (err?.code === 'P2023' || err?.code === 'P2025') {
      throw new OrderNotFoundError();
    }
    if (isDatabaseUnavailableError(err)) {
      throw new ServiceUnavailableError();
    }
    throw err;
  }
}

/**
 * Update order status with terminal-state transition validation and audit log (API-08).
 */
export async function updateOrderStatus(db, orderId, { status, notes = null, adminId = null } = {}) {
  if (!db || !db.order || typeof db.order.findUnique !== 'function' || typeof db.$transaction !== 'function') {
    throw new ServiceUnavailableError();
  }

  let existing;
  try {
    existing = await db.order.findUnique({ where: { id: orderId } });
  } catch (err) {
    if (err?.code === 'P2023' || err?.code === 'P2025') {
      throw new OrderNotFoundError();
    }
    if (isDatabaseUnavailableError(err)) {
      throw new ServiceUnavailableError();
    }
    throw err;
  }

  if (!existing) {
    throw new OrderNotFoundError();
  }

  const previousStatus = existing.status;
  const allowedNext = ALLOWED_STATUS_TRANSITIONS[previousStatus] || [];
  if (!allowedNext.includes(status)) {
    throw new InvalidStatusTransitionError(
      `Transisi status dari ${previousStatus} ke ${status} tidak diizinkan.`
    );
  }

  try {
    const updated = await db.$transaction(
      async (tx) => {
        const order = await tx.order.update({
          where: { id: orderId },
          data: { status },
        });

        await tx.orderStatusLog.create({
          data: {
            order_id: orderId,
            previous_status: previousStatus,
            new_status: status,
            changed_by_admin_id: adminId || null,
            notes: notes ? notes.trim() || null : null,
          },
        });

        return order;
      },
      { maxWait: 5000, timeout: 10000 }
    );

    return {
      id: updated.id,
      order_code: updated.order_code,
      status: updated.status,
      payment_status: updated.payment_status,
      updated_at:
        updated.updated_at instanceof Date
          ? updated.updated_at.toISOString()
          : updated.updated_at || new Date().toISOString(),
    };
  } catch (err) {
    if (err instanceof OrderNotFoundError || err instanceof InvalidStatusTransitionError) {
      throw err;
    }
    if (err?.code === 'P2023' || err?.code === 'P2025') {
      throw new OrderNotFoundError();
    }
    if (isDatabaseUnavailableError(err)) {
      throw new ServiceUnavailableError();
    }
    throw err;
  }
}

/**
 * Update payment status independently from order status (API-09, BR-05, BR-17, Q-26).
 * Allowed even when order status is DIBATALKAN.
 */
export async function updatePaymentStatus(db, orderId, { payment_status } = {}) {
  if (!db || !db.order || typeof db.order.findUnique !== 'function' || typeof db.order.update !== 'function') {
    throw new ServiceUnavailableError();
  }

  let existing;
  try {
    existing = await db.order.findUnique({ where: { id: orderId } });
  } catch (err) {
    if (err?.code === 'P2023' || err?.code === 'P2025') {
      throw new OrderNotFoundError();
    }
    if (isDatabaseUnavailableError(err)) {
      throw new ServiceUnavailableError();
    }
    throw err;
  }

  if (!existing) {
    throw new OrderNotFoundError();
  }

  try {
    const updated = await db.order.update({
      where: { id: orderId },
      data: { payment_status },
    });

    return {
      id: updated.id,
      status: updated.status,
      payment_status: updated.payment_status,
      updated_at:
        updated.updated_at instanceof Date
          ? updated.updated_at.toISOString()
          : updated.updated_at || new Date().toISOString(),
    };
  } catch (err) {
    if (err?.code === 'P2023' || err?.code === 'P2025') {
      throw new OrderNotFoundError();
    }
    if (isDatabaseUnavailableError(err)) {
      throw new ServiceUnavailableError();
    }
    throw err;
  }
}

function formatTitleCase(value) {
  if (!value || typeof value !== 'string') return '';
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

export function formatItemSummary(items = []) {
  if (!Array.isArray(items) || items.length === 0) return '';
  return items
    .map(
      (it) =>
        `${it.box_quantity} box ${formatTitleCase(it.product_type)} (${formatTitleCase(it.topping_option)})`
    )
    .join(', ');
}

export function buildOrdersWhere(query = {}) {
  const where = {};
  if (query.q && query.q.trim()) {
    const keyword = query.q.trim();
    where.OR = [
      { customer_name: { contains: keyword, mode: 'insensitive' } },
      { order_code: { contains: keyword, mode: 'insensitive' } },
    ];
  }
  if (query.status) {
    where.status = query.status;
  }
  if (query.payment_status) {
    where.payment_status = query.payment_status;
  }
  if (query.fulfillment_date_from || query.fulfillment_date_to) {
    where.fulfillment_date = {};
    if (query.fulfillment_date_from) {
      where.fulfillment_date.gte = new Date(`${query.fulfillment_date_from}T00:00:00.000Z`);
    }
    if (query.fulfillment_date_to) {
      where.fulfillment_date.lte = new Date(`${query.fulfillment_date_to}T00:00:00.000Z`);
    }
  }
  return where;
}

/**
 * List orders with search, filters, sorting, and pagination (API-05).
 */
export async function listOrders(db, query = {}) {
  if (!db || !db.order || typeof db.order.findMany !== 'function' || typeof db.order.count !== 'function') {
    throw new ServiceUnavailableError();
  }

  const page = Number(query.page) || 1;
  const perPage = Number(query.per_page) || 20;
  const sort = query.sort || 'created_at:desc';
  const [sortField, sortDir] = sort.split(':');

  const where = buildOrdersWhere(query);

  const skip = (page - 1) * perPage;
  const orderBy = { [sortField]: sortDir === 'asc' ? 'asc' : 'desc' };

  try {
    const [orders, total] = await Promise.all([
      db.order.findMany({
        where,
        orderBy,
        skip,
        take: perPage,
        include: { items: true },
      }),
      db.order.count({ where }),
    ]);

    return {
      data: orders.map((order) => ({
        id: order.id,
        order_code: order.order_code,
        customer_name: order.customer_name,
        status: order.status,
        payment_status: order.payment_status,
        fulfillment_date:
          order.fulfillment_date instanceof Date
            ? order.fulfillment_date.toISOString().slice(0, 10)
            : order.fulfillment_date,
        item_summary: formatItemSummary(order.items),
        created_at:
          order.created_at instanceof Date ? order.created_at.toISOString() : order.created_at,
      })),
      meta: {
        page,
        per_page: perPage,
        total,
      },
    };
  } catch (err) {
    if (isDatabaseUnavailableError(err)) {
      throw new ServiceUnavailableError();
    }
    throw err;
  }
}
