import { randomUUID } from 'node:crypto';
import { loadEnv } from '../config/env.js';
import {
  normalizeExtractionAndUncertainty,
  recomputeDraftUncertaintyAfterEdit,
} from '../utils/extractionUncertainty.js';
import { createSafeLogger } from '../utils/piiRedaction.js';
import { validateAiServiceResponse } from '../validators/aiValidator.js';
import { createOrderBodySchema } from '../validators/orderValidator.js';
import { buildDraftPersistenceData, markDraftConfirmed } from './aiDraftRetentionService.js';
import { createOrder, getOrderById } from './orderService.js';

export class AiDraftNotFoundError extends Error {
  constructor(message = 'Draft AI tidak ditemukan.') {
    super(message);
    this.name = 'AiDraftNotFoundError';
    this.statusCode = 404;
    this.code = 'DRAFT_NOT_FOUND';
  }
}

export class AiDraftStateError extends Error {
  constructor(message = 'Draft AI sudah dikonfirmasi atau dibuang dan tidak dapat diubah.') {
    super(message);
    this.name = 'AiDraftStateError';
    this.statusCode = 409;
    this.code = 'DRAFT_NOT_EDITABLE';
  }
}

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

/**
 * Save Admin corrections on a PENDING AI draft without creating an Order.
 */
export async function updateAiDraft(db, draftId, body) {
  if (!db?.aiExtractionDraft?.findUnique || !db?.aiExtractionDraft?.update) {
    throw new Error('Database client tidak mendukung pembaruan aiExtractionDraft.');
  }

  const existing = await db.aiExtractionDraft.findUnique({ where: { id: draftId } });
  if (!existing) {
    throw new AiDraftNotFoundError();
  }

  if (existing.status !== 'PENDING') {
    throw new AiDraftStateError();
  }

  const prevData = existing.extracted_data || {};
  const nextItems = Array.isArray(body.items)
    ? body.items.map((item) => ({
        ...item,
        qty_pcs: Number(item.box_quantity) * Number(item.pieces_per_box),
      }))
    : Array.isArray(prevData.items)
      ? prevData.items
      : [];

  const updatedExtraction = {
    customer_name:
      body.customer_name !== undefined
        ? body.customer_name && body.customer_name.trim()
          ? body.customer_name.trim()
          : null
        : (prevData.customer_name ?? null),
    customer_whatsapp:
      body.customer_whatsapp !== undefined
        ? body.customer_whatsapp && body.customer_whatsapp.trim()
          ? body.customer_whatsapp.trim()
          : null
        : (prevData.customer_whatsapp ?? null),
    fulfillment_date:
      body.fulfillment_date !== undefined ? body.fulfillment_date : (prevData.fulfillment_date ?? null),
    notes: body.notes !== undefined ? body.notes : (prevData.notes ?? ''),
    items: nextItems,
  };

  const prevUncertain = Array.isArray(existing.uncertain_fields) ? existing.uncertain_fields : [];
  const { uncertain_fields, missing_fields } = recomputeDraftUncertaintyAfterEdit({
    extraction: updatedExtraction,
    previousUncertainFields: prevUncertain,
  });

  const existingMeta =
    existing.extraction_meta && typeof existing.extraction_meta === 'object'
      ? existing.extraction_meta
      : {};

  const updated = await db.aiExtractionDraft.update({
    where: { id: draftId },
    data: {
      extracted_data: updatedExtraction,
      uncertain_fields,
      extraction_meta: {
        ...existingMeta,
        missing_fields,
      },
    },
  });

  return {
    draft_id: updated.id,
    status: updated.status,
    extraction: updatedExtraction,
    uncertain_fields,
    missing_fields,
    updated_at: updated.updated_at || null,
  };
}

/**
 * Confirm a PENDING AI draft into an Order using shared orderService.createOrder (API-14).
 * Idempotent: repeated confirmations on a CONFIRMED draft return the existing order without creating a duplicate.
 */
export async function confirmAiDraft(db, draftId, { body = {}, adminId = null } = {}) {
  if (!db?.aiExtractionDraft?.findUnique) {
    throw new Error('Database client tidak mendukung konfirmasi aiExtractionDraft.');
  }

  const draft = await db.aiExtractionDraft.findUnique({ where: { id: draftId } });
  if (!draft) {
    throw new AiDraftNotFoundError();
  }

  if (draft.status === 'DISCARDED') {
    throw new AiDraftStateError('Draft AI sudah dibuang dan tidak dapat dikonfirmasi.');
  }

  if (draft.status === 'CONFIRMED' && draft.confirmed_order_id) {
    const existingOrder =
      typeof getOrderById === 'function' ? await getOrderById(db, draft.confirmed_order_id) : null;
    return {
      draft_id: draft.id,
      status: 'CONFIRMED',
      idempotent: true,
      order: existingOrder || { id: draft.confirmed_order_id },
    };
  }

  const baseData = draft.extracted_data && typeof draft.extracted_data === 'object' ? draft.extracted_data : {};
  const candidatePayload = {
    customer_name: body.customer_name !== undefined ? body.customer_name : baseData.customer_name,
    customer_whatsapp:
      body.customer_whatsapp !== undefined ? body.customer_whatsapp : baseData.customer_whatsapp,
    fulfillment_date:
      body.fulfillment_date !== undefined ? body.fulfillment_date : baseData.fulfillment_date,
    notes: body.notes !== undefined ? body.notes : baseData.notes || '',
    items: (Array.isArray(body.items) ? body.items : baseData.items || []).map((item) =>
      item && typeof item === 'object'
        ? {
            product_type: item.product_type,
            box_quantity: item.box_quantity,
            pieces_per_box: item.pieces_per_box,
            topping_option: item.topping_option,
            ...(item.notes ? { notes: item.notes } : {}),
          }
        : item
    ),
  };

  const { error, value: validatedPayload } = createOrderBodySchema.validate(candidatePayload, {
    abortEarly: false,
    stripUnknown: false,
  });

  if (error) {
    const err = new Error('Data wajib pada draft belum lengkap atau tidak valid.');
    err.statusCode = 422;
    err.code = 'VALIDATION_ERROR';
    err.details = error.details.map((d) => ({
      field: d.path.join('.'),
      message: d.message,
    }));
    throw err;
  }

  const createdOrder = await createOrder(db, {
    payload: validatedPayload,
    source: 'AI',
    adminId,
  });

  await markDraftConfirmed({
    db,
    draftId: draft.id,
    orderId: createdOrder.id,
  });

  return {
    draft_id: draft.id,
    status: 'CONFIRMED',
    idempotent: false,
    order: createdOrder,
  };
}

/**
 * Check Internal AI Service availability (GEN-02) for Admin UI status indicator & manual fallback.
 */
export async function getAiServiceStatus({
  envConfig = null,
  fetchImpl = globalThis.fetch,
  logger = createSafeLogger(),
} = {}) {
  const config = envConfig || loadEnv();
  const baseUrl = config.aiService.url.replace(/\/+$/, '');
  const timeoutMs = Math.min(config.aiService.timeoutMs, 5000);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const checkedAt = new Date().toISOString();

  try {
    const response = await fetchImpl(`${baseUrl}/internal/v1/health`, {
      method: 'GET',
      signal: controller.signal,
    });

    if (!response.ok) {
      logger.warn('ai_status_check_unhealthy', { status: response.status });
      return {
        available: false,
        status: 'UNAVAILABLE',
        gemini_configured: false,
        model: null,
        fallback_to_manual: true,
        message: 'Layanan AI sedang mengalami gangguan. Gunakan formulir manual untuk mencatat pesanan.',
        checked_at: checkedAt,
      };
    }

    const payload = await response.json();
    const healthData = payload?.data || {};
    const geminiConfigured = Boolean(healthData.gemini_configured);
    const isOk = healthData.status === 'ok' && geminiConfigured;

    return {
      available: isOk,
      status: isOk ? 'AVAILABLE' : 'UNCONFIGURED',
      gemini_configured: geminiConfigured,
      model: healthData.model || null,
      fallback_to_manual: !isOk,
      message: isOk
        ? 'Layanan AI siap digunakan.'
        : 'Layanan AI belum dikonfigurasi penuh. Gunakan formulir manual untuk mencatat pesanan.',
      checked_at: checkedAt,
    };
  } catch (err) {
    const isTimeout = err?.name === 'AbortError' || err?.code === 'ABORT_ERR';
    logger.warn('ai_status_check_failed', { reason: isTimeout ? 'timeout' : 'unreachable' });
    return {
      available: false,
      status: isTimeout ? 'TIMEOUT' : 'UNAVAILABLE',
      gemini_configured: false,
      model: null,
      fallback_to_manual: true,
      message: 'Layanan AI tidak dapat dijangkau. Gunakan formulir manual untuk mencatat pesanan.',
      checked_at: checkedAt,
    };
  } finally {
    clearTimeout(timer);
  }
}
