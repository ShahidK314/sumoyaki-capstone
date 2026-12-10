import 'dotenv/config';
import Joi from 'joi';

const envSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'test', 'production').default('development'),
  PORT: Joi.number().integer().min(1).max(65535).default(3000),
  CORS_ORIGIN: Joi.string().uri({ allowRelative: false }).default('http://localhost:5173'),
  DATABASE_URL: Joi.string()
    .pattern(/^postgres(ql)?:\/\//)
    .when('NODE_ENV', {
      is: 'production',
      then: Joi.required(),
      otherwise: Joi.optional().allow(''),
    }),
  SESSION_SECRET: Joi.string()
    .min(16)
    .when('NODE_ENV', {
      is: 'production',
      then: Joi.string().min(32).required(),
      otherwise: Joi.string().min(16).default('dev-only-session-secret-change-me'),
    }),
  SESSION_TTL_HOURS: Joi.number().integer().min(1).max(168).default(12),
  SESSION_COOKIE_SECURE: Joi.boolean().default(false),
  INTERNAL_AI_SERVICE_URL: Joi.string()
    .uri({ scheme: ['http', 'https'] })
    .default('http://localhost:8000'),
  INTERNAL_AI_SERVICE_SECRET: Joi.string()
    .min(16)
    .when('NODE_ENV', {
      is: 'production',
      then: Joi.required(),
      otherwise: Joi.string().min(16).default('dev-only-internal-secret'),
    }),
  AI_REQUEST_TIMEOUT_MS: Joi.number().integer().min(1000).max(180000),
  AI_SERVICE_TIMEOUT_MS: Joi.number().integer().min(1000).max(180000),
  RAW_TEXT_RETENTION_DAYS: Joi.number().integer().min(1).max(365).default(30),
  TRACKING_RATE_LIMIT_MAX_PER_CODE: Joi.number().integer().min(1).max(100).default(5),
  TRACKING_RATE_LIMIT_MAX_PER_IP: Joi.number().integer().min(1).max(500).default(20),
  TRACKING_RATE_LIMIT_WINDOW_MINUTES: Joi.number().integer().min(1).max(1440).default(15),
}).unknown(true);

export function loadEnv(rawEnv = process.env) {
  const { error, value } = envSchema.validate(rawEnv, {
    abortEarly: false,
    convert: true,
  });

  if (error) {
    const fields = error.details.map((d) => d.path.join('.')).join(', ');
    throw new Error(`Konfigurasi environment backend tidak valid pada field: ${fields}`);
  }

  return Object.freeze({
    nodeEnv: value.NODE_ENV,
    port: value.PORT,
    corsOrigin: value.CORS_ORIGIN,
    databaseUrl: value.DATABASE_URL || '',
    session: Object.freeze({
      secret: value.SESSION_SECRET,
      ttlHours: value.SESSION_TTL_HOURS,
      cookieSecure: value.NODE_ENV === 'production' ? true : Boolean(value.SESSION_COOKIE_SECURE),
    }),
    aiService: Object.freeze({
      url: value.INTERNAL_AI_SERVICE_URL,
      sharedSecret: value.INTERNAL_AI_SERVICE_SECRET,
      timeoutMs: value.AI_REQUEST_TIMEOUT_MS ?? value.AI_SERVICE_TIMEOUT_MS ?? 75000,
    }),
    retentionDays: value.RAW_TEXT_RETENTION_DAYS,
    trackingRateLimit: Object.freeze({
      maxPerCode: value.TRACKING_RATE_LIMIT_MAX_PER_CODE,
      maxPerIp: value.TRACKING_RATE_LIMIT_MAX_PER_IP,
      windowMinutes: value.TRACKING_RATE_LIMIT_WINDOW_MINUTES,
    }),
  });
}

export function getSafeConfigSummary(config) {
  return {
    nodeEnv: config.nodeEnv,
    port: config.port,
    corsOrigin: config.corsOrigin,
    databaseConfigured: Boolean(config.databaseUrl),
    sessionTtlHours: config.session.ttlHours,
    sessionCookieSecure: config.session.cookieSecure,
    aiServiceUrl: config.aiService.url,
    aiTimeoutMs: config.aiService.timeoutMs,
    retentionDays: config.retentionDays,
    trackingRateLimit: config.trackingRateLimit,
  };
}

export function redactSecrets(text) {
  if (typeof text !== 'string') return '';
  return text
    .replace(/(postgres(?:ql)?:\/\/[^:\s]+:)([^@\s]+)(@)/gi, '$1[REDACTED]$3')
    .replace(/((?:secret|password|token|api[_-]?key)\s*[:=]\s*)([^\s,;]+)/gi, '$1[REDACTED]');
}
