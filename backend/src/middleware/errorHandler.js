import { redactPii } from '../utils/piiRedaction.js';

const PRISMA_ERROR_MAP = {
  P2002: {
    statusCode: 409,
    code: 'CONFLICT',
    message: 'Data sudah terdaftar atau terjadi konflik kode unik.',
  },
  P2025: {
    statusCode: 404,
    code: 'NOT_FOUND',
    message: 'Data yang diminta tidak ditemukan.',
  },
  P2023: {
    statusCode: 404,
    code: 'NOT_FOUND',
    message: 'Data yang diminta tidak ditemukan.',
  },
  P1001: {
    statusCode: 503,
    code: 'SERVICE_UNAVAILABLE',
    message: 'Layanan database sedang tidak tersedia. Silakan coba beberapa saat lagi.',
  },
};

export function errorHandler(err, _req, res, _next) {
  const isJsonSyntaxError =
    err?.type === 'entity.parse.failed' || (err instanceof SyntaxError && err?.status === 400);

  if (isJsonSyntaxError) {
    return res.status(400).json({
      error: {
        code: 'INVALID_JSON',
        message: 'Format JSON pada body permintaan tidak valid.',
      },
    });
  }

  const mappedPrisma = err?.code && PRISMA_ERROR_MAP[err.code] ? PRISMA_ERROR_MAP[err.code] : null;
  if (mappedPrisma) {
    return res.status(mappedPrisma.statusCode).json({
      error: {
        code: mappedPrisma.code,
        message: mappedPrisma.message,
      },
    });
  }

  if (err?.code === 'ECONNREFUSED') {
    return res.status(503).json({
      error: {
        code: 'SERVICE_UNAVAILABLE',
        message: 'Layanan database sedang tidak tersedia. Silakan coba beberapa saat lagi.',
      },
    });
  }

  const statusCode = err?.statusCode || err?.status || 500;
  const code = err?.code || (statusCode === 503 ? 'SERVICE_UNAVAILABLE' : 'INTERNAL_ERROR');

  // Never leak stack traces, SQL/Prisma details, or PII in API responses (NFR-13, NFR-16, DP-09)
  const isSafeClientError = statusCode >= 400 && statusCode < 500;
  const safeMessage =
    isSafeClientError || statusCode === 503 || err?.exposeMessage
      ? redactPii(err.message || 'Permintaan tidak dapat diproses.')
      : 'Terjadi kesalahan internal pada server. Silakan coba beberapa saat lagi.';

  const body = {
    error: {
      code,
      message: safeMessage,
    },
  };

  if (err?.fallbackToManual) {
    body.error.fallback_to_manual = true;
  }

  if (Array.isArray(err?.details) && err.details.length > 0) {
    body.error.details = redactPii(err.details);
  }

  return res.status(statusCode).json(body);
}
