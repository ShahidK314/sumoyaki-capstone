import { redactSecrets } from '../config/env.js';

const SENSITIVE_KEYS = new Set([
  'customer_name',
  'customer_whatsapp',
  'raw_text',
  'password',
  'password_hash',
  'secret',
  'token',
  'api_key',
  'apikey',
  'authorization',
  'cookie',
]);

const PHONE_PATTERN = /(?:\+62|62|0)8[1-9][0-9\-\s.]{6,14}/g;
const KV_PII_PATTERN =
  /\b(customer_name|customer_whatsapp|raw_text|nama_pelanggan|nomor_whatsapp)\s*[:=]\s*("[^"]*"|'[^']*'|[^\s,;]+)/gi;

/**
 * Redact secrets and personal data (names, WhatsApp numbers, raw chat text)
 * from log strings and structured metadata objects (DP-05, DP-09).
 */
export function redactPii(value, seen = new WeakSet()) {
  if (value === null || value === undefined) {
    return value;
  }

  if (typeof value === 'string') {
    return redactSecrets(value)
      .replace(KV_PII_PATTERN, '$1=[REDACTED_PII]')
      .replace(PHONE_PATTERN, '[REDACTED_PHONE]');
  }

  if (typeof value !== 'object') {
    return value;
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (seen.has(value)) {
    return '[CIRCULAR]';
  }
  seen.add(value);

  if (Array.isArray(value)) {
    return value.map((item) => redactPii(item, seen));
  }

  const sanitized = {};
  for (const [key, val] of Object.entries(value)) {
    if (SENSITIVE_KEYS.has(key.toLowerCase())) {
      sanitized[key] = '[REDACTED_PII]';
    } else {
      sanitized[key] = redactPii(val, seen);
    }
  }
  return sanitized;
}

/**
 * Application logger that enforces PII and secret redaction on every entry.
 */
export function createSafeLogger({ sink = console } = {}) {
  const emit = (level, message, meta = undefined) => {
    const safeMessage = redactPii(String(message || ''));
    const safeMeta = meta !== undefined ? redactPii(meta) : undefined;
    const fn = typeof sink?.[level] === 'function' ? sink[level].bind(sink) : console.log;
    if (safeMeta !== undefined) {
      fn(safeMessage, safeMeta);
    } else {
      fn(safeMessage);
    }
  };

  return {
    info: (message, meta) => emit('info', message, meta),
    warn: (message, meta) => emit('warn', message, meta),
    error: (message, meta) => emit('error', message, meta),
  };
}
