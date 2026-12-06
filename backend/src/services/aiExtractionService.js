import { randomUUID } from 'node:crypto';
import { loadEnv } from '../config/env.js';
import { normalizeExtractionAndUncertainty } from '../utils/extractionUncertainty.js';
import { createSafeLogger } from '../utils/piiRedaction.js';
import { validateAiServiceResponse } from '../validators/aiValidator.js';
import { buildDraftPersistenceData } from './aiDraftRetentionService.js';

export class AiExtractionError extends Error {
  constructor(statusCode, code, message, { fallbackToManual = true } = {}) {
    super(message);
    this.name = 'AiExtractionError';
    this.statusCode = statusCode;
    this.code = code;
    this.exposeMessage = true;
    this.fallbackToManual = fallbackToManual;
  }
}

function mapUpstreamStatusToError(statusCode) {
  if (statusCode === 429) {
    return new AiExtractionError(
      429,
      'QUOTA_EXCEEDED',
      'Kuota layanan AI sedang penuh. Silakan lanjutkan pencatatan melalui formulir manual.'
    );
  }
  if (statusCode === 504) {
    return new AiExtractionError(
      504,
      'AI_TIMEOUT',
      'Layanan AI melebihi batas waktu. Silakan lanjutkan pencatatan melalui formulir manual.'
    );
  }
  if (statusCode === 503) {
    return new AiExtractionError(
      503,
      'AI_UNAVAILABLE',
      'Layanan AI sedang tidak tersedia. Silakan lanjutkan pencatatan melalui formulir manual.'
    );
  }
  return new AiExtractionError(
    502,
    'PROVIDER_ERROR',
    'Hasil ekstraksi AI tidak dapat diproses. Silakan lanjutkan pencatatan melalui formulir manual.'
  );
}

/**
 * Call Internal AI Service (GEN-01) with configurable timeout from env (Q-28).
 */
export async function callInternalAiExtraction({
  rawText,
  privacyMode = 'MASKED',
  promptVersion,
  modelConfigId,
  locale = 'id-ID',
  requestId = randomUUID(),
  envConfig = null,
  fetchImpl = globalThis.fetch,
  logger = createSafeLogger(),
}) {
  const config = envConfig || loadEnv();
  const baseUrl = config.aiService.url.replace(/\/+$/, '');
  const timeoutMs = config.aiService.timeoutMs;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let response;
  try {
    response = await fetchImpl(`${baseUrl}/internal/v1/extractions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Internal-Secret': config.aiService.sharedSecret,
      },
      body: JSON.stringify({
        request_id: requestId,
        raw_text: rawText,
        privacy_mode: privacyMode,
        ...(promptVersion ? { prompt_version: promptVersion } : {}),
        ...(modelConfigId ? { model_config_id: modelConfigId } : {}),
        locale,
      }),
      signal: controller.signal,
    });
  } catch (err) {
    if (err?.name === 'AbortError' || err?.code === 'ABORT_ERR') {
      logger.warn('ai_extraction_express_timeout', { requestId, timeoutMs });
      throw mapUpstreamStatusToError(504);
    }
    logger.warn('ai_extraction_upstream_unreachable', { requestId });
    throw mapUpstreamStatusToError(503);
  } finally {
    clearTimeout(timer);
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    logger.warn('ai_extraction_invalid_json', { requestId, status: response.status });
    throw mapUpstreamStatusToError(response.ok ? 502 : response.status);
  }

  if (!response.ok) {
    logger.warn('ai_extraction_upstream_error', { requestId, status: response.status });
    throw mapUpstreamStatusToError(response.status);
  }

  const validation = validateAiServiceResponse(payload);
  if (!validation.valid) {
    logger.warn('ai_extraction_schema_rejected', { requestId });
    throw new AiExtractionError(
      502,
      'PROVIDER_ERROR',
      `${validation.reason} Silakan lanjutkan pencatatan melalui formulir manual.`
    );
  }

  return validation.value;
}

/**
 * Orchestrate GEN-01 extraction call and persist result as AiExtractionDraft (never as Order).
 */
export async function createAiExtractionDraft({
  db,
  body,
  adminId = null,
  requestId = randomUUID(),
  envConfig = null,
  fetchImpl = globalThis.fetch,
  logger = createSafeLogger(),
}) {
  if (!db?.aiExtractionDraft?.create) {
    throw new Error('Database client tidak mendukung penyimpanan aiExtractionDraft.');
  }

  const config = envConfig || loadEnv();
  const aiResult = await callInternalAiExtraction({
    rawText: body.raw_text,
    privacyMode: body.privacy_mode,
    promptVersion: body.prompt_version,
    modelConfigId: body.model_config_id,
    locale: body.locale,
    requestId,
    envConfig: config,
    fetchImpl,
    logger,
  });

  const normalized = normalizeExtractionAndUncertainty({
    rawText: body.raw_text,
    extraction: aiResult.extraction,
    uncertainFields: aiResult.uncertain_fields,
    missingFields: aiResult.missing_fields,
    warnings: aiResult.warnings,
  });

  const draftPayload = buildDraftPersistenceData({
    rawText: body.raw_text,
    extractedData: normalized.extraction,
    uncertainFields: normalized.uncertain_fields,
    modelInfo: JSON.stringify(aiResult.model_info),
    extractionMeta: {
      missing_fields: normalized.missing_fields,
      warnings: normalized.warnings,
      latency_ms: aiResult.latency_ms ?? null,
      request_id: requestId,
    },
    adminId,
    retentionDays: config.retentionDays,
  });

  const savedDraft = await db.aiExtractionDraft.create({
    data: draftPayload,
  });

  return {
    draft_id: savedDraft.id,
    status: savedDraft.status,
    extraction: normalized.extraction,
    uncertain_fields: normalized.uncertain_fields,
    missing_fields: normalized.missing_fields,
    warnings: normalized.warnings,
    model_info: aiResult.model_info,
    latency_ms: aiResult.latency_ms ?? null,
    raw_text_retention_until: savedDraft.raw_text_retention_until,
  };
}
