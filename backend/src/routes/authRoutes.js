import { Router } from 'express';
import { requireAdmin as defaultRequireAdmin } from '../middleware/authMiddleware.js';

export function createAuthRouter({ requireAdmin = defaultRequireAdmin } = {}) {
  const router = Router();
  const authGuard = typeof requireAdmin === 'function' ? requireAdmin : defaultRequireAdmin;

  // API-02 — GET /api/v1/auth/me (check active Admin server-side session)
  router.get('/me', authGuard, (req, res) => {
    return res.status(200).json({
      data: {
        admin: {
          id: req.admin.id,
          name: req.admin.name,
        },
      },
    });
  });

  return router;
}
