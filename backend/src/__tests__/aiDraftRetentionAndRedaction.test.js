import { describe, it, expect, vi } from 'vitest';
import { redactPii, createSafeLogger } from '../utils/piiRedaction.js';
import { errorHandler } from '../middleware/errorHandler.js';
import {
  REDACTED_RAW_TEXT_PLACEHOLDER,
  computeRetentionUntil,
  buildDraftPersistenceData,
  purgeExpiredRawText,
  startRetentionCleanupScheduler,
} from '../services/aiDraftRetentionService.js';

describe('Retensi Teks WhatsApp & Redaksi Data Pribadi pada Log (DP-05, DP-09, Q-22)', () => {
  it('meredaksi nama pelanggan, nomor WhatsApp, dan raw_text dari string maupun objek log', () => {
    const rawLog =
      'Gagal proses customer_name="Rina Maharani" customer_whatsapp=081200001201 raw_text="pesan tako 2 box" hubungi +62812-3456-7890';
    const sanitizedText = redactPii(rawLog);

    expect(sanitizedText).not.toContain('Rina Maharani');
    expect(sanitizedText).not.toContain('081200001201');
    expect(sanitizedText).not.toContain('+62812-3456-7890');
    expect(sanitizedText).not.toContain('pesan tako 2 box');
    expect(sanitizedText).toContain('[REDACTED_PII]');
    expect(sanitizedText).toContain('[REDACTED_PHONE]');

    const sink = { info: vi.fn(), warn: vi.fn(), error: vi.fn() };
    const logger = createSafeLogger({ sink });
    logger.error('order_failed', {
      order_code: 'SMY-20261206-K3M9QX',
      customer_name: 'Rina Maharani',
      customer_whatsapp: '+6281200001201',
      raw_text: 'Halo kak mau pesan takoyaki octopus 2 box',
      detail: 'Kontak 081200001201 gagal',
    });

    expect(sink.error).toHaveBeenCalledTimes(1);
    const [, loggedMeta] = sink.error.mock.calls[0];
    expect(loggedMeta.order_code).toBe('SMY-20261206-K3M9QX');
    expect(loggedMeta.customer_name).toBe('[REDACTED_PII]');
    expect(loggedMeta.customer_whatsapp).toBe('[REDACTED_PII]');
    expect(loggedMeta.raw_text).toBe('[REDACTED_PII]');
    expect(loggedMeta.detail).not.toContain('081200001201');
  });

  it('memastikan errorHandler meredaksi data pribadi pada respons error 4xx/5xx', () => {
    const res = {
      statusCode: 200,
      body: null,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(payload) {
        this.body = payload;
        return this;
      },
    };

    errorHandler(
      {
        statusCode: 400,
        code: 'VALIDATION_ERROR',
        message: 'Input tidak valid untuk customer_whatsapp=081200001201',
      },
      {},
      res,
      () => {}
    );

    expect(res.statusCode).toBe(400);
    expect(res.body.error.message).not.toContain('081200001201');
    expect(res.body.error.message).toContain('[REDACTED_PII]');
  });

  it('menghitung penanda retensi raw_text dari konfigurasi env dan menyusun payload draft PENDING', () => {
    const now = new Date('2026-12-06T10:00:00.000Z');
    const customUntil = computeRetentionUntil({ now, retentionDays: 7 });
    expect(customUntil.toISOString()).toBe('2026-12-13T10:00:00.000Z');

    const draftPayload = buildDraftPersistenceData({
      rawText: 'Kak pesan takoyaki keju 10 pcs 2 box',
      extractedData: { items: [{ product_type: 'TAKOYAKI', box_quantity: 2 }] },
      uncertainFields: ['fulfillment_date'],
      modelInfo: 'gemini-3.5-flash-lite',
      retentionDays: 14,
      now,
    });

    expect(draftPayload.status).toBe('PENDING');
    expect(draftPayload.raw_text).toBe('Kak pesan takoyaki keju 10 pcs 2 box');
    expect(draftPayload.created_at.toISOString()).toBe('2026-12-06T10:00:00.000Z');
    expect(draftPayload.raw_text_retention_until.toISOString()).toBe('2026-12-20T10:00:00.000Z');
  });

  it('menjalankan scheduler pembersihan raw_text otomatis saat startup dan menangani error DB dengan aman', async () => {
    const updateMany = vi.fn().mockResolvedValue({ count: 2 });
    const sink = { info: vi.fn(), warn: vi.fn(), error: vi.fn() };
    const logger = createSafeLogger({ sink });

    const scheduler = startRetentionCleanupScheduler({
      db: { aiExtractionDraft: { updateMany } },
      intervalMs: 60_000,
      logger,
      nowFn: () => new Date('2026-12-06T12:00:00.000Z'),
    });

    await new Promise((resolve) => setTimeout(resolve, 20));
    scheduler.stop();
    expect(updateMany).toHaveBeenCalledTimes(1);
    expect(sink.info).toHaveBeenCalledWith('ai_draft_raw_text_retention_purge_completed', {
      purgedCount: 2,
      cutoffIso: '2026-12-06T12:00:00.000Z',
    });

    const failingScheduler = startRetentionCleanupScheduler({
      db: {
        aiExtractionDraft: {
          updateMany: vi.fn().mockRejectedValue(new Error('DB connection error 081234567890')),
        },
      },
      intervalMs: 60_000,
      logger,
    });
    await new Promise((resolve) => setTimeout(resolve, 20));
    failingScheduler.stop();
    expect(sink.warn).toHaveBeenCalled();
  });

  it('membersihkan raw_text yang melewati batas retensi secara terjadwal tanpa mencatat PII ke log', async () => {
    const updateMany = vi.fn().mockResolvedValue({ count: 3 });
    const sink = { info: vi.fn(), warn: vi.fn(), error: vi.fn() };
    const logger = createSafeLogger({ sink });
    const now = new Date('2026-12-06T12:00:00.000Z');

    const result = await purgeExpiredRawText({
      db: { aiExtractionDraft: { updateMany } },
      now,
      logger,
    });

    expect(updateMany).toHaveBeenCalledWith({
      where: {
        raw_text_retention_until: { lte: now },
        raw_text: { not: REDACTED_RAW_TEXT_PLACEHOLDER },
      },
      data: {
        raw_text: REDACTED_RAW_TEXT_PLACEHOLDER,
      },
    });
    expect(result).toEqual({
      purgedCount: 3,
      cutoffIso: '2026-12-06T12:00:00.000Z',
    });
    expect(sink.info).toHaveBeenCalledWith('ai_draft_raw_text_retention_purge_completed', {
      purgedCount: 3,
      cutoffIso: '2026-12-06T12:00:00.000Z',
    });
  });
});
