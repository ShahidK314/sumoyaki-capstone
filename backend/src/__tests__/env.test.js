import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnv, getSafeConfigSummary, redactSecrets } from '../config/env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..', '..', '..');

describe('Konfigurasi Environment & Pengamanan Kredensial Backend', () => {
  it('memuat nilai default [TBD]/USULAN dengan aman di mode development', () => {
    const config = loadEnv({ NODE_ENV: 'development' });

    expect(config.port).toBe(3000);
    expect(config.aiService.timeoutMs).toBe(75000);
    expect(config.retentionDays).toBe(30);
    expect(config.trackingRateLimit).toEqual({
      maxPerCode: 5,
      maxPerIp: 20,
      windowMinutes: 15,
    });
  });

  it('menolak konfigurasi production jika DATABASE_URL atau SESSION_SECRET tidak valid', () => {
    expect(() =>
      loadEnv({
        NODE_ENV: 'production',
        SESSION_SECRET: 'short',
      })
    ).toThrow(/Konfigurasi environment backend tidak valid/);
  });

  it('tidak membocorkan secret atau password database pada ringkasan dan redaksi log', () => {
    const config = loadEnv({
      NODE_ENV: 'production',
      DATABASE_URL: 'postgresql://postgres:superSecretPass123@db.example.supabase.co:5432/postgres',
      SESSION_SECRET: 'a-very-secure-session-secret-at-least-32-chars',
      INTERNAL_AI_SERVICE_SECRET: 'internal-shared-secret-key',
    });

    const summary = JSON.stringify(getSafeConfigSummary(config));
    expect(summary).not.toContain('superSecretPass123');
    expect(summary).not.toContain('a-very-secure-session-secret');
    expect(summary).not.toContain('internal-shared-secret-key');
    expect(config.session.cookieSecure).toBe(true);

    const redacted = redactSecrets(
      'Error connecting postgresql://postgres:superSecretPass123@db.example.supabase.co:5432/postgres with api_key=AIzaSySecret123'
    );
    expect(redacted).not.toContain('superSecretPass123');
    expect(redacted).not.toContain('AIzaSySecret123');
    expect(redacted).toContain('[REDACTED]');
  });

  it('memastikan frontend/.env.example tidak memuat kredensial server/AI/database', () => {
    const frontendEnvExample = fs.readFileSync(
      path.join(repoRoot, 'frontend', '.env.example'),
      'utf8'
    );
    expect(frontendEnvExample).not.toMatch(/DATABASE_URL|SESSION_SECRET|GEMINI_API_KEY|INTERNAL_AI_SERVICE_SECRET/i);
  });
});
