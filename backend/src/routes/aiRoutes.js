import { Router } from 'express';
import { resolveAuthGuard } from '../middleware/authMiddleware.js';
import { validateRequest } from '../validators/orderValidator.js';
import {
  extractionRequestBodySchema,
  updateDraftBodySchema,
} from '../validators/aiValidator.js';
import {
  confirmAiDraft,
  createAiExtractionDraft,
  discardAiDraft,
  getAiDraft,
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
  const authGuard = resolveAuthGuard(requireAdmin);

  const handleGetDraft = async (req, res, next) => {
    try {
      const result = await getAiDraft(db, req.params.draftId);
      return res.status(200).json({ data: result });
    } catch (err) {
      return next(err);
    }
  };

  const handleUpdateDraft = async (req, res, next) => {
    try {
      const result = await updateAiDraft(db, req.params.draftId, req.body);
      return res.status(200).json({ data: result });
    } catch (err) {
      return next(err);
    }
  };

  const handleConfirmDraft = async (req, res, next) => {
    try {
      const result = await confirmAiDraft(db, req.params.draftId, {
        body: req.body || {},
        adminId: req.admin?.id || null,
      });
      return res.status(result.idempotent ? 200 : 201).json({ data: result });
    } catch (err) {
      return next(err);
    }
  };

  const handleDiscardDraft = async (req, res, next) => {
    try {
      const result = await discardAiDraft(db, req.params.draftId);
      return res.status(200).json({ data: result });
    } catch (err) {
      return next(err);
    }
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

  // API-12 — GET /api/v1/ai/extractions/:draftId & /api/v1/ai/drafts/:draftId
  router.get('/extractions/:draftId', authGuard, handleGetDraft);
  router.get('/drafts/:draftId', authGuard, handleGetDraft);

  // API-13 — PATCH /api/v1/ai/extractions/:draftId & /api/v1/ai/drafts/:draftId
  router.patch(
    '/extractions/:draftId',
    authGuard,
    validateRequest({ body: updateDraftBodySchema }),
    handleUpdateDraft
  );
  router.patch(
    '/drafts/:draftId',
    authGuard,
    validateRequest({ body: updateDraftBodySchema }),
    handleUpdateDraft
  );

  // API-14 — POST /api/v1/ai/extractions/:draftId/confirm & /api/v1/ai/drafts/:draftId/confirm
  router.post('/extractions/:draftId/confirm', authGuard, handleConfirmDraft);
  router.post('/drafts/:draftId/confirm', authGuard, handleConfirmDraft);

  // API-15 — PATCH /api/v1/ai/extractions/:draftId/discard & /api/v1/ai/drafts/:draftId/discard
  router.patch('/extractions/:draftId/discard', authGuard, handleDiscardDraft);
  router.patch('/drafts/:draftId/discard', authGuard, handleDiscardDraft);

  return router;
}
