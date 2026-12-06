import { Router } from 'express';
import { verifyOrderTracking } from '../services/orderTrackingService.js';
import { validateOrderTrackingPayload } from '../validators/trackingValidator.js';

export function createPublicRouter({ db = null } = {}) {
  const router = Router();

  // API-10: POST /api/v1/public/order-tracking (publik, baca-saja, tanpa sesi)
  router.post('/order-tracking', async (req, res, next) => {
    try {
      const validation = validateOrderTrackingPayload(req.body);
      if (!validation.ok) {
        const errorBody = {
          code: validation.code,
          message: validation.message,
        };
        if (validation.details.length > 0) {
          errorBody.details = validation.details;
        }
        return res.status(validation.statusCode).json({ error: errorBody });
      }

      const trackedOrder = await verifyOrderTracking(db, {
        orderCode: validation.value.order_code,
        customerWhatsapp: validation.value.customer_whatsapp,
      });

      return res.status(200).json({ data: trackedOrder });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
