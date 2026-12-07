import { Router } from 'express';
import {
  DEFAULT_SESSION_COOKIE_NAME,
  parseCookies,
  requireAdmin as defaultRequireAdmin,
} from '../middleware/authMiddleware.js';
import { createLoginRateLimiter } from '../middleware/loginRateLimiter.js';
import { validateRequest } from '../validators/orderValidator.js';
import { loginBodySchema } from '../validators/authValidator.js';
import { verifyPassword } from '../utils/password.js';

function buildSessionCookieHeader({
  cookieName = DEFAULT_SESSION_COOKIE_NAME,
  value = '',
  maxAgeSeconds = 0,
  cookieSecure = false,
}) {
  const parts = [
    `${cookieName}=${encodeURIComponent(value)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${maxAgeSeconds}`,
    cookieSecure ? 'SameSite=None' : 'SameSite=Lax',
  ];
  if (cookieSecure) {
    parts.push('Secure');
  }
  return parts.join('; ');
}

export function createAuthRouter({
  db = null,
  sessionStore = null,
  requireAdmin = defaultRequireAdmin,
  envConfig = null,
  nowFn = undefined,
} = {}) {
  const router = Router();
  const authGuard = typeof requireAdmin === 'function' ? requireAdmin : defaultRequireAdmin;
  const loginRateLimiter = createLoginRateLimiter({ nowFn });
  const ttlHours = envConfig?.session?.ttlHours ?? 12;
  const cookieSecure = Boolean(envConfig?.session?.cookieSecure);

  // API-01 — POST /api/v1/auth/login (server-side session + HttpOnly cookie)
  router.post(
    '/login',
    validateRequest({ body: loginBodySchema }),
    loginRateLimiter.checkLimit,
    async (req, res, next) => {
      try {
        if (!db?.adminUser || typeof sessionStore?.createSession !== 'function') {
          return res.status(503).json({
            error: {
              code: 'SERVICE_UNAVAILABLE',
              message: 'Layanan autentikasi belum siap.',
            },
          });
        }

        const normalizedEmail = req.body.email.trim().toLowerCase();
        const admin = await db.adminUser.findUnique({
          where: { email: normalizedEmail },
        });

        const passwordValid = admin && verifyPassword(req.body.password, admin.password_hash);
        if (!passwordValid) {
          loginRateLimiter.recordFailure(req);
          return res.status(401).json({
            error: {
              code: 'INVALID_CREDENTIALS',
              message: 'Email atau kata sandi tidak sesuai.',
            },
          });
        }

        loginRateLimiter.reset(req);
        const { sessionId } = await sessionStore.createSession({
          id: admin.id,
          name: admin.name,
        });

        res.setHeader(
          'Set-Cookie',
          buildSessionCookieHeader({
            value: sessionId,
            maxAgeSeconds: ttlHours * 3600,
            cookieSecure,
          })
        );

        return res.status(200).json({
          data: {
            admin: {
              id: admin.id,
              name: admin.name,
            },
          },
        });
      } catch (err) {
        return next(err);
      }
    }
  );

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

  // API-03 — POST /api/v1/auth/logout (destroy server-side session and clear cookie)
  router.post('/logout', async (req, res, next) => {
    try {
      const cookies = parseCookies(req.headers?.cookie);
      const sessionId = req.sessionId || cookies[DEFAULT_SESSION_COOKIE_NAME];

      if (sessionId && typeof sessionStore?.deleteSession === 'function') {
        await sessionStore.deleteSession(sessionId);
      }

      res.setHeader(
        'Set-Cookie',
        buildSessionCookieHeader({
          value: '',
          maxAgeSeconds: 0,
          cookieSecure,
        })
      );

      return res.status(200).json({
        data: {
          logged_out: true,
        },
      });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
