const MAX_TRACKED_KEYS = 1000;

export function createLoginRateLimiter({
  maxAttempts = 5,
  maxIpAttempts = 20,
  windowMinutes = 15,
  nowFn = () => Date.now(),
} = {}) {
  const attempts = new Map();
  const ipAttempts = new Map();
  const windowMs = Math.max(1, Number(windowMinutes) || 15) * 60 * 1000;

  function resolveIp(req) {
    return req.ip || req.socket?.remoteAddress || 'unknown-ip';
  }

  function resolveKey(req) {
    const ip = resolveIp(req);
    const email = String(req.body?.email || '').trim().toLowerCase();
    return { ipKey: ip, pairKey: `${ip}:${email}` };
  }

  function pruneExpired(record, now) {
    if (!record) return [];
    return record.filter((ts) => now - ts < windowMs);
  }

  function sweepStore(store, now) {
    if (store.size <= MAX_TRACKED_KEYS) return;
    for (const [k, timestamps] of store.entries()) {
      const valid = pruneExpired(timestamps, now);
      if (valid.length === 0) {
        store.delete(k);
      } else {
        store.set(k, valid);
      }
    }
  }

  function getValid(store, key, now) {
    const valid = pruneExpired(store.get(key), now);
    if (valid.length === 0) {
      store.delete(key);
    } else {
      store.set(key, valid);
    }
    return valid;
  }

  return {
    checkLimit(req, res, next) {
      const now = nowFn();
      const { ipKey, pairKey } = resolveKey(req);
      const validPair = getValid(attempts, pairKey, now);
      const validIp = getValid(ipAttempts, ipKey, now);

      if (validPair.length >= maxAttempts || validIp.length >= maxIpAttempts) {
        const oldestRelevant = Math.min(
          validPair.length >= maxAttempts ? validPair[0] : now,
          validIp.length >= maxIpAttempts ? validIp[0] : now
        );
        const retryAfterSec = Math.max(1, Math.ceil((oldestRelevant + windowMs - now) / 1000));
        res.set('Retry-After', String(retryAfterSec));

        return res.status(429).json({
          error: {
            code: 'RATE_LIMITED',
            message:
              'Terlalu banyak percobaan login gagal. Silakan tunggu beberapa menit sebelum mencoba lagi.',
          },
        });
      }
      return next();
    },

    recordFailure(req) {
      const now = nowFn();
      const { ipKey, pairKey } = resolveKey(req);
      sweepStore(attempts, now);
      sweepStore(ipAttempts, now);

      const validPair = pruneExpired(attempts.get(pairKey), now);
      validPair.push(now);
      attempts.set(pairKey, validPair);

      const validIp = pruneExpired(ipAttempts.get(ipKey), now);
      validIp.push(now);
      ipAttempts.set(ipKey, validIp);
    },

    reset(req) {
      const { pairKey } = resolveKey(req);
      attempts.delete(pairKey);
    },
  };
}
