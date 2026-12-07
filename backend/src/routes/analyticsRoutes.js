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

export function createDashboardRouter({ db, requireAdmin }) {
  const router = Router();
  const authGuard = resolveAuthGuard(requireAdmin);

  // API-16 — GET /api/v1/dashboard/summary
  router.get(
    '/summary',
    authGuard,
    validateRequest({ query: analyticsFilterQuerySchema }),
    async (req, res, next) => {
      try {
        const result = await getDashboardSummary(db, req.query);
        return res.status(200).json(result);
      } catch (err) {
        return next(err);
      }
    }
  );

  return router;
}

export function createAnalyticsRouter({ db, requireAdmin }) {
  const router = Router();
  const authGuard = resolveAuthGuard(requireAdmin);

  // API-17 — GET /api/v1/analytics/toppings
  router.get(
    '/toppings',
    authGuard,
    validateRequest({ query: analyticsFilterQuerySchema }),
    async (req, res, next) => {
      try {
        const result = await getToppingAnalytics(db, req.query);
        return res.status(200).json(result);
      } catch (err) {
        return next(err);
      }
    }
  );

  // API-18 — GET /api/v1/analytics/products
  router.get(
    '/products',
    authGuard,
    validateRequest({ query: analyticsFilterQuerySchema }),
    async (req, res, next) => {
      try {
        const result = await getProductAnalytics(db, req.query);
        return res.status(200).json(result);
      } catch (err) {
        return next(err);
      }
    }
  );

  // API-19 — GET /api/v1/analytics/trends
  router.get(
    '/trends',
    authGuard,
    validateRequest({ query: analyticsFilterQuerySchema }),
    async (req, res, next) => {
      try {
        const result = await getTrendAnalytics(db, req.query);
        return res.status(200).json(result);
      } catch (err) {
        return next(err);
      }
    }
  );

  return router;
}
