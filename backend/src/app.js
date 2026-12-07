import express from 'express';
import { createAuthRouter } from './routes/authRoutes.js';
import { createOrdersRouter } from './routes/ordersRoutes.js';
import { createAnalyticsRouter, createDashboardRouter } from './routes/analyticsRoutes.js';
import { createAiRouter } from './routes/aiRoutes.js';
import { createPublicRouter } from './routes/publicRoutes.js';
import { createDocsRouter } from './routes/docsRoutes.js';
import { createSessionMiddleware } from './middleware/authMiddleware.js';
import { errorHandler } from './middleware/errorHandler.js';
import {
  createCorsMiddleware,
  notFoundHandler,
  requestIdMiddleware,
  securityHeadersMiddleware,
} from './middleware/securityMiddleware.js';

export function createApp({
  db = null,
  sessionStore = null,
  requireAdmin = null,
  attachSession = null,
  envConfig = null,
  fetchImpl = globalThis.fetch,
} = {}) {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(requestIdMiddleware);
  app.use(securityHeadersMiddleware);
  app.use(createCorsMiddleware({ allowedOrigin: envConfig?.corsOrigin || process.env.CORS_ORIGIN || 'http://localhost:5173' }));
  app.use(express.json({ limit: '1mb' }));

  if (typeof attachSession === 'function') {
    app.use(attachSession);
  } else if (sessionStore) {
    app.use(createSessionMiddleware({ sessionStore }));
  }

  app.get('/api/v1/health', (_req, res) => {
    res.status(200).json({ data: { status: 'ok' } });
  });

  app.use('/api/v1/auth', createAuthRouter({ db, sessionStore, requireAdmin, envConfig }));
  app.use('/api/v1/orders', createOrdersRouter({ db, requireAdmin }));
  app.use('/api/v1/dashboard', createDashboardRouter({ db, requireAdmin }));
  app.use('/api/v1/analytics', createAnalyticsRouter({ db, requireAdmin }));
  app.use('/api/v1/ai', createAiRouter({ db, requireAdmin, envConfig, fetchImpl }));
  app.use('/api/v1/public', createPublicRouter({ db, envConfig }));
  app.use('/api/v1/docs', createDocsRouter());

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
