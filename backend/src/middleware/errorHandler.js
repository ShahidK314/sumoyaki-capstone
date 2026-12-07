import { redactPii } from '../utils/piiRedaction.js';

export function errorHandler(err, _req, res, _next) {
  const isJsonSyntaxError = err?.type === 'entity.parse.failed' || (err instanceof SyntaxError && err?.status === 400);
  const statusCode = isJsonSyntaxError ? 400 : err?.statusCode || err?.status || 500;
  const code = isJsonSyntaxError
    ? 'INVALID_JSON'
    : err?.code || (statusCode === 503 ? 'SERVICE_UNAVAILABLE' : 'INTERNAL_ERROR');

  // Never leak stack traces, SQL/Prisma details, or PII in API responses (NFR-13, NFR-16, DP-09)
  const isSafeClientError = statusCode >= 400 && statusCode < 500;
  const safeMessage = isJsonSyntaxError
    ? 'Format JSON pada body permintaan tidak valid.'
    : isSafeClientError || statusCode === 503 || err?.exposeMessage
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
    body.error.details = err.details;
  }

  return res.status(statusCode).json(body);
}
