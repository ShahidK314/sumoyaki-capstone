import { loadEnv } from '../config/env.js';

export const GENERIC_RATE_LIMIT_MESSAGE =
  'Terlalu banyak percobaan verifikasi gagal. Silakan tunggu beberapa menit sebelum mencoba lagi.';

/**
 * Rate limiter khusus endpoint pelacakan publik (API-10 / NFR-23).
 * Ambang batas dibaca dari konfigurasi (Q-30 masih USULAN, bukan nilai final).
 */
export function createTrackingRateLimiter({ envConfig = null, nowFn = () => Date.now() } = {}) {
  const config = envConfig || loadEnv();
  const { maxPerCode, maxPerIp, windowMinutes } = config.trackingRateLimit;
  const windowMs = windowMinutes * 60 * 1000;

  const codeFailures = new Map();
  const ipFailures = new Map();

  function pruneAndGet(store, key, now) {
    const entry = store.get(key);
    if (!entry) return null;
    if (now >= entry.resetAt) {
      store.delete(key);
      return null;
    }
    return entry;
  }

  function sweepExpired(store, now) {
    if (store.size <= 1000) return;
    for (const [k, entry] of store.entries()) {
      if (now >= entry.resetAt) {
        store.delete(k);
      }
    }
  }

  function increment(store, key, now) {
    sweepExpired(store, now);
    const existing = pruneAndGet(store, key, now);
    if (existing) {
      existing.count += 1;
      return existing;
    }
    const created = { count: 1, resetAt: now + windowMs };
    store.set(key, created);
    return created;
  }

  function getClientIp(req) {
    return req.ip || req.socket?.remoteAddress || 'unknown';
  }

  function getNormalizedCode(req) {
    const raw = req.body?.order_code;
    return typeof raw === 'string' ? raw.trim().toUpperCase() : '';
  }

  return {
    checkLimit(req, res, next) {
      const now = nowFn();
      const ipKey = getClientIp(req);
      const codeKey = getNormalizedCode(req);

      const ipEntry = pruneAndGet(ipFailures, ipKey, now);
      const codeEntry = codeKey ? pruneAndGet(codeFailures, codeKey, now) : null;

      const ipExceeded = ipEntry && ipEntry.count >= maxPerIp;
      const codeExceeded = codeEntry && codeEntry.count >= maxPerCode;

      if (ipExceeded || codeExceeded) {
        const retryAfterMs = Math.max(
          ipExceeded ? ipEntry.resetAt - now : 0,
          codeExceeded ? codeEntry.resetAt - now : 0
        );
        const retryAfterSec = Math.max(1, Math.ceil(retryAfterMs / 1000));
        res.set('Retry-After', String(retryAfterSec));

        return res.status(429).json({
          error: {
            code: 'TOO_MANY_ATTEMPTS',
            message: GENERIC_RATE_LIMIT_MESSAGE,
          },
        });
      }

      return next();
    },

    recordFailure(req) {
      const now = nowFn();
      const ipKey = getClientIp(req);
      const codeKey = getNormalizedCode(req);

      increment(ipFailures, ipKey, now);
      if (codeKey) {
        increment(codeFailures, codeKey, now);
      }
    },
  };
}
