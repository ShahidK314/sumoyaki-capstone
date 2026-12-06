import { Router } from 'express';
import { validateRequest } from '../validators/orderValidator.js';
import { extractionRequestBodySchema } from '../validators/aiValidator.js';
import { createAiExtractionDraft } from '../services/aiExtractionService.js';

export function createAiRouter({
  db,
  requireAdmin,
  envConfig = null,
  fetchImpl = globalThis.fetch,
} = {}) {
  const router = Router();

  const authGuard =
    typeof requireAdmin === 'function'
      ? requireAdmin
      : (req, res, next) => {
          if (!req.admin || !req.admin.id) {
            return res.status(401).json({
              error: {
                code: 'UNAUTHENTICATED',
                message: 'Sesi Admin tidak ditemukan atau telah berakhir.',
              },
            });
          }
          return next();
        };

  // API-11 — POST /api/v1/ai/extractions
  router.post(
    '/extractions',
    authGuard,
    validateRequest({ body: extractionRequestBodySchema }),
    async (req, res, next) => {
      try {
        const result = await createAiExtractionDraft({
          db,
          body: req.body,
          adminId: req.admin?.id || null,
          envConfig,
          fetchImpl,
        });
        return res.status(201).json({ data: result });
      } catch (err) {
        return next(err);
      }
    }
  );

  return router;
}
