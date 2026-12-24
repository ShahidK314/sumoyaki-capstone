import { Router } from 'express';
import { resolveAuthGuard } from '../middleware/authMiddleware.js';
import {
  createOrderBodySchema,
  listOrdersQuerySchema,
  updateOrderBodySchema,
  updateOrderStatusBodySchema,
  updatePaymentStatusBodySchema,
  validateRequest,
} from '../validators/orderValidator.js';
import {
  createOrder,
  getOrderById,
  getOrderStatusLogs,
  listOrders,
  OrderNotFoundError,
  updateOrder,
  updateOrderStatus,
  updatePaymentStatus,
} from '../services/orderService.js';
import { EXPORT_CONTENT_TYPE, exportOrdersToExcel } from '../services/orderExportService.js';

export function createOrdersRouter({ db, requireAdmin }) {
  const router = Router();
  const authGuard = resolveAuthGuard(requireAdmin);

  // API-05 — GET /api/v1/orders (list orders with search, filters, sorting, and pagination)
  router.get('/', authGuard, validateRequest({ query: listOrdersQuerySchema }), async (req, res, next) => {
    try {
      const result = await listOrders(db, req.query);
      return res.status(200).json(result);
    } catch (err) {
      return next(err);
    }
  });

  // GET /api/v1/orders/export — Excel export with the same filters as API-05.
  // Registered before /:orderId so "export" is never treated as an order identifier.
  router.get('/export', authGuard, validateRequest({ query: listOrdersQuerySchema }), async (req, res, next) => {
    try {
      const { buffer, filename } = await exportOrdersToExcel(db, req.query);
      res.setHeader('Content-Type', EXPORT_CONTENT_TYPE);
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Content-Length', buffer.length);
      return res.status(200).end(buffer);
    } catch (err) {
      return next(err);
    }
  });

  // API-06 — GET /api/v1/orders/:orderId (order detail for detail & edit pages)
  router.get('/:orderId', authGuard, async (req, res, next) => {
    try {
      const order = await getOrderById(db, req.params.orderId);
      if (!order) {
        return next(new OrderNotFoundError());
      }
      return res.status(200).json({ data: order });
    } catch (err) {
      return next(err);
    }
  });

  // GET /api/v1/orders/:orderId/status-logs (audit status history without customer PII)
  router.get('/:orderId/status-logs', authGuard, async (req, res, next) => {
    try {
      const logs = await getOrderStatusLogs(db, req.params.orderId);
      return res.status(200).json({ data: logs });
    } catch (err) {
      return next(err);
    }
  });

  // API-07 — PATCH /api/v1/orders/:orderId (edit order data without creating new order)
  router.patch('/:orderId', authGuard, validateRequest({ body: updateOrderBodySchema }), async (req, res, next) => {
    try {
      const updated = await updateOrder(db, req.params.orderId, req.body);
      return res.status(200).json({ data: updated });
    } catch (err) {
      return next(err);
    }
  });

  // API-08 — PATCH /api/v1/orders/:orderId/status (update order status + audit log)
  router.patch(
    '/:orderId/status',
    authGuard,
    validateRequest({ body: updateOrderStatusBodySchema }),
    async (req, res, next) => {
      try {
        const updated = await updateOrderStatus(db, req.params.orderId, {
          status: req.body.status,
          notes: req.body.notes,
          adminId: req.admin?.id || null,
        });
        return res.status(200).json({ data: updated });
      } catch (err) {
        return next(err);
      }
    }
  );

  // API-09 — PATCH /api/v1/orders/:orderId/payment-status (update payment status independently)
  router.patch(
    '/:orderId/payment-status',
    authGuard,
    validateRequest({ body: updatePaymentStatusBodySchema }),
    async (req, res, next) => {
      try {
        const updated = await updatePaymentStatus(db, req.params.orderId, {
          payment_status: req.body.payment_status,
        });
        return res.status(200).json({ data: updated });
      } catch (err) {
        return next(err);
      }
    }
  );

  // API-04 — POST /api/v1/orders (manual order creation only)
  router.post('/', authGuard, validateRequest({ body: createOrderBodySchema }), async (req, res, next) => {
    try {
      const created = await createOrder(db, {
        payload: req.body,
        source: 'MANUAL',
        adminId: req.admin?.id || null,
      });
      return res.status(201).json({ data: created });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
