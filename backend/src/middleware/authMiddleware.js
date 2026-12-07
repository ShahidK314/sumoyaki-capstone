export const DEFAULT_SESSION_COOKIE_NAME = 'sumoyaki_sid';

export function parseCookies(cookieHeader) {
  if (typeof cookieHeader !== 'string' || !cookieHeader.trim()) {
    return {};
  }

  return cookieHeader.split(';').reduce((acc, part) => {
    const eqIdx = part.indexOf('=');
    if (eqIdx <= 0) return acc;
    const key = part.slice(0, eqIdx).trim();
    const rawVal = part.slice(eqIdx + 1).trim();
    try {
      acc[key] = decodeURIComponent(rawVal);
    } catch {
      acc[key] = rawVal;
    }
    return acc;
  }, {});
}

export function createSessionMiddleware({
  sessionStore = null,
  cookieName = DEFAULT_SESSION_COOKIE_NAME,
} = {}) {
  return async (req, _res, next) => {
    if (req.admin && req.admin.id) {
      return next();
    }

    if (!sessionStore || typeof sessionStore.getSession !== 'function') {
      return next();
    }

    try {
      const cookies = parseCookies(req.headers?.cookie);
      const sessionId = cookies[cookieName];
      if (!sessionId) {
        req.admin = null;
        return next();
      }

      const session = await sessionStore.getSession(sessionId);
      if (!session || !session.admin || !session.admin.id) {
        req.admin = null;
        return next();
      }

      if (session.expiresAt && new Date(session.expiresAt).getTime() <= Date.now()) {
        req.admin = null;
        return next();
      }

      req.admin = {
        id: session.admin.id,
        name: session.admin.name,
      };
      req.sessionId = sessionId;
      return next();
    } catch (err) {
      return next(err);
    }
  };
}

export function requireAdmin(req, res, next) {
  if (!req.admin || !req.admin.id) {
    return res.status(401).json({
      error: {
        code: 'UNAUTHENTICATED',
        message: 'Sesi Admin tidak ditemukan atau telah berakhir.',
      },
    });
  }
  return next();
}

export function resolveAuthGuard(customRequireAdmin) {
  return typeof customRequireAdmin === 'function' ? customRequireAdmin : requireAdmin;
}
