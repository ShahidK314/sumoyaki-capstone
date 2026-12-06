import express from 'express';
import { createAuthRouter } from './routes/authRoutes.js';
import { createOrdersRouter } from './routes/ordersRoutes.js';
import { createAnalyticsRouter, createDashboardRouter } from './routes/analyticsRoutes.js';
import { createSessionMiddleware } from './middleware/authMiddleware.js';
import { errorHandler } from './middleware/errorHandler.js';

export function createApp({
  db = null,
  sessionStore = null,
  requireAdmin = null,
  attachSession = null,
} = {}) {
  const app = express();

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  if (typeof attachSession === 'function') {
    app.use(attachSession);
  } else if (sessionStore) {
    app.use(createSessionMiddleware({ sessionStore }));
  }

  app.get('/api/v1/health', (_req, res) => {
    res.status(200).json({ data: { status: 'ok' } });
  });

  app.use('/api/v1/auth', createAuthRouter({ requireAdmin }));
  app.use('/api/v1/orders', createOrdersRouter({ db, requireAdmin }));
  app.use('/api/v1/dashboard', createDashboardRouter({ db, requireAdmin }));
  app.use('/api/v1/analytics', createAnalyticsRouter({ db, requireAdmin }));

  app.use(errorHandler);
  return app;
}
