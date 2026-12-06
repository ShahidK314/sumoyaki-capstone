import { Router } from 'express';
import { verifyOrderTracking } from '../services/orderTrackingService.js';

export function createPublicRouter({ db = null } = {}) {
  const router = Router();

  // API-10: POST /api/v1/public/order-tracking (publik, baca-saja, tanpa sesi)
  router.post('/order-tracking', async (req, res, next) => {
    try {
      const body = req.body;
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return res.status(400).json({
          error: {
            code: 'BAD_REQUEST',
            message: 'Body permintaan harus berupa objek JSON yang valid.',
          },
        });
      }

      const rawCode = typeof body.order_code === 'string' ? body.order_code.trim() : '';
      const rawWhatsapp =
        typeof body.customer_whatsapp === 'string' ? body.customer_whatsapp.trim() : '';

      if (!rawCode || !rawWhatsapp) {
        return res.status(400).json({
          error: {
            code: 'BAD_REQUEST',
            message: 'Kode pesanan dan nomor WhatsApp wajib diisi.',
          },
        });
      }

      const trackedOrder = await verifyOrderTracking(db, {
        orderCode: rawCode,
        customerWhatsapp: rawWhatsapp,
      });

      return res.status(200).json({ data: trackedOrder });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
