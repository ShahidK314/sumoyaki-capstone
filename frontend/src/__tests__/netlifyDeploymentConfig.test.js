import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';

const frontendRoot = path.resolve(import.meta.dirname, '..', '..');

describe('Konfigurasi Deployment Frontend ke Netlify (LOG-15)', () => {
  it('memiliki netlify.toml dengan build command, publish dist, proxy /api/* sebelum SPA fallback 200', () => {
    const netlifyTomlPath = path.join(frontendRoot, 'netlify.toml');
    expect(fs.existsSync(netlifyTomlPath)).toBe(true);

    const content = fs.readFileSync(netlifyTomlPath, 'utf-8');
    expect(content).toContain('command = "npm run build"');
    expect(content).toContain('publish = "dist"');
    expect(content).toContain('from = "/api/*"');
    expect(content).toContain('to = "https://sumoyaki-backend-production.up.railway.app/api/:splat"');
    expect(content).toContain('force = true');
    expect(content).toContain('from = "/*"');
    expect(content).toContain('to = "/index.html"');
    expect(content).toContain('status = 200');
    expect(content.indexOf('from = "/api/*"')).toBeLessThan(content.indexOf('from = "/*"'));
  });

  it('memiliki public/_redirects dengan proxy /api/* (200!) sebelum pengalihan rute SPA ke index.html', () => {
    const redirectsPath = path.join(frontendRoot, 'public', '_redirects');
    expect(fs.existsSync(redirectsPath)).toBe(true);

    const lines = fs
      .readFileSync(redirectsPath, 'utf-8')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    expect(lines).toEqual([
      '/api/* https://sumoyaki-backend-production.up.railway.app/api/:splat 200!',
      '/* /index.html 200',
    ]);
  });

  it('.env.example hanya memuat variabel VITE_ publik dan tidak membocorkan kredensial backend', () => {
    const envExamplePath = path.join(frontendRoot, '.env.example');
    const content = fs.readFileSync(envExamplePath, 'utf-8');

    expect(content).toContain('VITE_API_BASE_URL=');
    expect(content).toContain('VITE_API_TIMEOUT_MS=');

    const keys = content
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#'))
      .map((line) => line.split('=')[0]);

    expect(keys.length).toBeGreaterThanOrEqual(2);
    for (const key of keys) {
      expect(key.startsWith('VITE_')).toBe(true);
    }
  });
});
