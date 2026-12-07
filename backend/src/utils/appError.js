export class AppError extends Error {
  constructor({
    statusCode = 500,
    code = 'INTERNAL_ERROR',
    message = 'Terjadi kesalahan pada server.',
    details = [],
    exposeMessage = undefined,
    fallbackToManual = false,
  } = {}) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = Array.isArray(details) ? details : [];
    this.exposeMessage = exposeMessage ?? (statusCode >= 400 && statusCode < 500);
    this.fallbackToManual = Boolean(fallbackToManual);
  }
}
