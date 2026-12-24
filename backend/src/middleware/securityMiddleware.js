import crypto from 'node:crypto';

export function securityHeadersMiddleware(_req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cache-Control', 'no-store');
  next();
}

const SAFE_REQUEST_ID_PATTERN = /^[a-zA-Z0-9._-]{1,64}$/;

export function requestIdMiddleware(req, res, next) {
  const incoming = typeof req.headers['x-request-id'] === 'string' ? req.headers['x-request-id'].trim() : '';
  const requestId = SAFE_REQUEST_ID_PATTERN.test(incoming) ? incoming : crypto.randomUUID();
  req.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);
  next();
}

export function createCorsMiddleware({ allowedOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173' } = {}) {
  const allowedOrigins = String(allowedOrigin)
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  return (req, res, next) => {
    const requestOrigin = req.headers.origin;
    if (requestOrigin) {
      if (!allowedOrigins.includes(requestOrigin)) {
        return res.status(403).json({
          error: {
            code: 'CORS_ORIGIN_DENIED',
            message: 'Origin permintaan tidak diizinkan.',
          },
        });
      }
      res.setHeader('Access-Control-Allow-Origin', requestOrigin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,PUT,DELETE,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Accept,X-Request-Id');
      res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition');
    }

    if (req.method === 'OPTIONS') {
      return res.status(204).end();
    }
    return next();
  };
}

export function notFoundHandler(_req, res) {
  return res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: 'Endpoint yang diminta tidak ditemukan.',
    },
  });
}
