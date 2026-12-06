import crypto from 'node:crypto';

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const NEW_ORDER_CODE_REGEX = /^SMY-\d{8}-[A-Z0-9]{6}$/;
const HISTORICAL_ORDER_CODE_REGEX = /^SMY-\d{3,4}$/;

export class OrderCodeConflictError extends Error {
  constructor(message = 'Gagal membuat kode pesanan unik setelah beberapa percobaan.') {
    super(message);
    this.name = 'OrderCodeConflictError';
    this.statusCode = 409;
    this.code = 'ORDER_CODE_CONFLICT';
  }
}

export function getJakartaDateCompact(date = new Date()) {
  const formatted = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
  return formatted.replace(/-/g, '');
}

export function formatOrderCode(fulfillmentDate) {
  let yyyymmdd;
  if (typeof fulfillmentDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(fulfillmentDate.trim())) {
    yyyymmdd = fulfillmentDate.trim().replace(/-/g, '');
  } else if (fulfillmentDate instanceof Date && !Number.isNaN(fulfillmentDate.getTime())) {
    yyyymmdd = getJakartaDateCompact(fulfillmentDate);
  } else {
    yyyymmdd = getJakartaDateCompact();
  }

  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += CODE_ALPHABET[crypto.randomInt(0, CODE_ALPHABET.length)];
  }
  return `SMY-${yyyymmdd}-${suffix}`;
}

export function isValidOrderCode(code) {
  if (typeof code !== 'string') return false;
  const trimmed = code.trim().toUpperCase();
  return NEW_ORDER_CODE_REGEX.test(trimmed) || HISTORICAL_ORDER_CODE_REGEX.test(trimmed);
}

export function isUniqueConstraintError(err) {
  if (!err) return false;
  // Prisma P2002 or PostgreSQL 23505
  return err.code === 'P2002' || err.code === '23505' || err.statusCode === 409;
}

/**
 * Generates a unique order code and executes `createWithCode(orderCode)` with retry on unique constraint collision.
 * Throws OrderCodeConflictError (409 ORDER_CODE_CONFLICT) if maxAttempts are exhausted.
 */
export async function executeWithUniqueOrderCode({
  fulfillmentDate,
  createWithCode,
  maxAttempts = 5,
  codeGenerator = formatOrderCode,
}) {
  if (typeof createWithCode !== 'function') {
    throw new TypeError('createWithCode callback wajib berupa fungsi.');
  }

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const candidateCode = codeGenerator(fulfillmentDate);
    try {
      return await createWithCode(candidateCode);
    } catch (err) {
      if (!isUniqueConstraintError(err)) {
        throw err;
      }
      if (attempt === maxAttempts) {
        throw new OrderCodeConflictError();
      }
    }
  }

  throw new OrderCodeConflictError();
}
