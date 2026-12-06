import { Router } from 'express';
import { validateRequest } from '../validators/orderValidator.js';
import {
  extractionRequestBodySchema,
  updateDraftBodySchema,
} from '../validators/aiValidator.js';
import {
  confirmAiDraft,
  createAiExtractionDraft,
  getAiServiceStatus,
  updateAiDraft,
} from '../services/aiExtractionService.js';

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

  // GET /api/v1/ai/status — check AI service availability for UI & manual fallback
  router.get('/status', authGuard, async (_req, res, next) => {
    try {
      const result = await getAiServiceStatus({ envConfig, fetchImpl });
      return res.status(200).json({ data: result });
    } catch (err) {
      return next(err);
    }
  });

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

  // API-13 — PATCH /api/v1/ai/drafts/:draftId (save Admin corrections on draft without creating order)
  router.patch(
    '/drafts/:draftId',
    authGuard,
    validateRequest({ body: updateDraftBodySchema }),
    async (req, res, next) => {
      try {
        const result = await updateAiDraft(db, req.params.draftId, req.body);
        return res.status(200).json({ data: result });
      } catch (err) {
        return next(err);
      }
    }
  );

  // API-14 — POST /api/v1/ai/drafts/:draftId/confirm (idempotent confirmation via shared orderService.createOrder)
  router.post('/drafts/:draftId/confirm', authGuard, async (req, res, next) => {
    try {
      const result = await confirmAiDraft(db, req.params.draftId, {
        body: req.body || {},
        adminId: req.admin?.id || null,
      });
      return res.status(result.idempotent ? 200 : 201).json({ data: result });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
