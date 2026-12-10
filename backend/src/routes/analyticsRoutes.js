import { Router } from 'express';
import { resolveAuthGuard } from '../middleware/authMiddleware.js';
import { validateRequest } from '../validators/orderValidator.js';
import { analyticsFilterQuerySchema } from '../validators/analyticsValidator.js';
import {
  getDashboardSummary,
  getProductAnalytics,
  getToppingAnalytics,
  getTrendAnalytics,
} from '../services/analyticsService.js';

function createAnalyticsHandler(db, serviceFn) {
  return async (req, res, next) => {
    try {
      const result = await serviceFn(db, req.query);
      res.set('Cache-Control', 'no-store');
      return res.status(200).json(result);
    } catch (err) {
      return next(err);
    }
  };
}

export function createDashboardRouter({ db, requireAdmin }) {
  const router = Router();
  const authGuard = resolveAuthGuard(requireAdmin);

  // API-16 — GET /api/v1/dashboard/summary
  router.get(
    '/summary',
    authGuard,
    validateRequest({ query: analyticsFilterQuerySchema }),
    createAnalyticsHandler(db, getDashboardSummary)
  );

  return router;
}

export function createAnalyticsRouter({ db, requireAdmin }) {
  const router = Router();
  const authGuard = resolveAuthGuard(requireAdmin);
  const validateFilter = validateRequest({ query: analyticsFilterQuerySchema });

  // Alias API-16 — GET /api/v1/analytics/summary (selaras dengan GET /api/v1/dashboard/summary)
  router.get('/summary', authGuard, validateFilter, createAnalyticsHandler(db, getDashboardSummary));

  // API-17 — GET /api/v1/analytics/toppings
  router.get('/toppings', authGuard, validateFilter, createAnalyticsHandler(db, getToppingAnalytics));

  // API-18 — GET /api/v1/analytics/products
  router.get('/products', authGuard, validateFilter, createAnalyticsHandler(db, getProductAnalytics));

  // API-19 — GET /api/v1/analytics/trends
  router.get('/trends', authGuard, validateFilter, createAnalyticsHandler(db, getTrendAnalytics));

  return router;
}
