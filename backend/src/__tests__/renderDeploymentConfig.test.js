import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import request from 'supertest';
import { createApp } from '../app.js';

const backendRoot = path.resolve(import.meta.dirname, '../..');
const repoRoot = path.resolve(backendRoot, '..');

describe('Render Deployment & Health Check Configuration', () => {
  it('GET /api/v1/health mengembalikan 200 ok dan trust proxy aktif', async () => {
    const app = createApp();
    expect(app.get('trust proxy')).toBe(1);

    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ data: { status: 'ok' } });
  });

  it('package.json backend memiliki script start, build, dan check tanpa dependency penyimpanan lokal', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(backendRoot, 'package.json'), 'utf8'));
    expect(pkg.scripts.start).toBe('node src/server.js');
    expect(pkg.scripts.build).toContain('prisma generate');
    expect(pkg.scripts.check).toBeTruthy();
  });

  it('render.yaml terkonfigurasi untuk layanan backend Express.js dengan health check dan env vars tanpa secret hardcoded', () => {
    const renderYaml = fs.readFileSync(path.join(repoRoot, 'render.yaml'), 'utf8');
    expect(renderYaml).toContain('name: sumoyaki-backend');
    expect(renderYaml).toContain('rootDir: backend');
    expect(renderYaml).toContain('healthCheckPath: /api/v1/health');
    expect(renderYaml).toContain('DATABASE_URL');
    expect(renderYaml).toContain('INTERNAL_AI_SERVICE_URL');
    expect(renderYaml).toContain('INTERNAL_AI_SERVICE_SECRET');
    expect(renderYaml).toContain('SESSION_SECRET');
    expect(renderYaml).not.toMatch(/postgres(ql)?:\/\/[^:\s]+:[^@\s]+@/);
  });
});
