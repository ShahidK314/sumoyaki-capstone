export function createLoginRateLimiter({
  maxAttempts = 5,
  windowMinutes = 15,
  nowFn = () => Date.now(),
} = {}) {
  const attempts = new Map();
  const windowMs = Math.max(1, Number(windowMinutes) || 15) * 60 * 1000;

  function resolveKey(req) {
    const ip = req.ip || req.headers['x-forwarded-for'] || 'unknown-ip';
    const email = String(req.body?.email || '').trim().toLowerCase();
    return `${ip}:${email}`;
  }

  function pruneExpired(record, now) {
    if (!record) return [];
    return record.filter((ts) => now - ts < windowMs);
  }

  return {
    checkLimit(req, res, next) {
      const now = nowFn();
      const key = resolveKey(req);
      const validTimestamps = pruneExpired(attempts.get(key), now);
      if (validTimestamps.length === 0) {
        attempts.delete(key);
      } else {
        attempts.set(key, validTimestamps);
      }

      if (validTimestamps.length >= maxAttempts) {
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
      const key = resolveKey(req);
      const validTimestamps = pruneExpired(attempts.get(key), now);
      validTimestamps.push(now);
      attempts.set(key, validTimestamps);
    },

    reset(req) {
      const key = resolveKey(req);
      attempts.delete(key);
    },
  };
}
