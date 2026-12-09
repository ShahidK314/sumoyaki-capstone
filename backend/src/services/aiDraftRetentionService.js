import { loadEnv } from '../config/env.js';
import { createSafeLogger } from '../utils/piiRedaction.js';

export const REDACTED_RAW_TEXT_PLACEHOLDER = '[REDACTED_RETENTION_EXPIRED]';

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Compute raw_text_retention_until using configured RAW_TEXT_RETENTION_DAYS (Q-12/Q-22).
 * Retention policy remains configurable via environment variables rather than hardcoded.
 */
export function computeRetentionUntil({
  now = new Date(),
  retentionDays = loadEnv().retentionDays,
} = {}) {
  const baseMs = now instanceof Date ? now.getTime() : new Date(now).getTime();
  const days = Number(retentionDays);
  if (!Number.isFinite(baseMs) || !Number.isInteger(days) || days < 1) {
    throw new Error('Konfigurasi masa retensi raw_text tidak valid.');
  }
  return new Date(baseMs + days * DAY_MS);
}

/**
 * Build Prisma-ready AiExtractionDraft payload with retention marker and PENDING status.
 */
export function buildDraftPersistenceData({
  rawText,
  extractedData,
  uncertainFields = [],
  modelInfo = null,
  extractionMeta = null,
  adminId = null,
  retentionDays = loadEnv().retentionDays,
  now = new Date(),
}) {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    throw new Error('Teks percakapan (raw_text) wajib diisi.');
  }

  const createdAt = now instanceof Date ? now : new Date(now);

  return {
    raw_text: rawText,
    raw_text_retention_until: computeRetentionUntil({ now: createdAt, retentionDays }),
    created_at: createdAt,
    extracted_data: extractedData ?? {},
    uncertain_fields: uncertainFields ?? [],
    model_info: modelInfo || null,
    status: 'PENDING',
    extraction_meta: extractionMeta || null,
    created_by_admin_id: adminId || null,
  };
}

/**
 * Scheduled cleanup procedure to scrub expired raw_text values from ai_extraction_drafts
 * while keeping non-PII draft status and order audit references intact (DP-05, Q-22).
 */
export async function purgeExpiredRawText({
  db,
  now = new Date(),
  logger = createSafeLogger(),
} = {}) {
  if (!db?.aiExtractionDraft?.updateMany) {
    throw new Error('Database client tidak mendukung operasi retensi aiExtractionDraft.');
  }

  const cutoff = now instanceof Date ? now : new Date(now);
  const result = await db.aiExtractionDraft.updateMany({
    where: {
      raw_text_retention_until: { lte: cutoff },
      raw_text: { not: REDACTED_RAW_TEXT_PLACEHOLDER },
    },
    data: {
      raw_text: REDACTED_RAW_TEXT_PLACEHOLDER,
    },
  });

  const purgedCount = Number(result?.count || 0);
  logger.info('ai_draft_raw_text_retention_purge_completed', {
    purgedCount,
    cutoffIso: cutoff.toISOString(),
  });

  return { purgedCount, cutoffIso: cutoff.toISOString() };
}

export async function markDraftConfirmed({ db, draftId, orderId, now = new Date() }) {
  if (!db?.aiExtractionDraft?.update) {
    throw new Error('Database client tidak mendukung pembaruan status draft AI.');
  }
  return db.aiExtractionDraft.update({
    where: { id: draftId },
    data: {
      status: 'CONFIRMED',
      confirmed_at: now instanceof Date ? now : new Date(now),
      confirmed_order_id: orderId,
    },
  });
}

export async function markDraftDiscarded({ db, draftId, now = new Date() }) {
  if (!db?.aiExtractionDraft?.update) {
    throw new Error('Database client tidak mendukung pembaruan status draft AI.');
  }
  return db.aiExtractionDraft.update({
    where: { id: draftId },
    data: {
      status: 'DISCARDED',
      discarded_at: now instanceof Date ? now : new Date(now),
    },
  });
}

const DEFAULT_RETENTION_SWEEP_INTERVAL_MS = 6 * 60 * 60 * 1000;

/**
 * Start periodic cleanup for expired raw_text values on ai_extraction_drafts (NFR-08, DP-09).
 */
export function startRetentionCleanupScheduler({
  db,
  intervalMs = DEFAULT_RETENTION_SWEEP_INTERVAL_MS,
  logger = createSafeLogger(),
  nowFn = () => new Date(),
} = {}) {
  if (!db?.aiExtractionDraft?.updateMany) {
    return {
      stop: () => {},
      runNow: async () => ({ purgedCount: 0, cutoffIso: nowFn().toISOString() }),
    };
  }

  const runNow = async () => {
    try {
      return await purgeExpiredRawText({ db, now: nowFn(), logger });
    } catch (err) {
      logger.warn('ai_draft_raw_text_retention_purge_failed', {
        reason: err?.code || err?.name || 'UNKNOWN_ERROR',
      });
      return { purgedCount: 0, cutoffIso: nowFn().toISOString() };
    }
  };

  void runNow();
  const safeInterval = Math.max(60_000, Number(intervalMs) || DEFAULT_RETENTION_SWEEP_INTERVAL_MS);
  const timer = setInterval(() => {
    void runNow();
  }, safeInterval);
  if (typeof timer.unref === 'function') {
    timer.unref();
  }

  return {
    stop: () => clearInterval(timer),
    runNow,
  };
}
