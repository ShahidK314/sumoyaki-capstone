import { describe, it, expect } from 'vitest';
import http from 'node:http';
import { probeHealthEndpoint, runColdStartSuite } from '../../scripts/measure-cold-start.mjs';

describe('Cold Start Probe Helper (TRA-08)', () => {
  it('mengukur latensi cold vs warm endpoint health secara akurat', async () => {
    let calls = 0;
    const server = http.createServer((req, res) => {
      calls += 1;
      const delayMs = calls === 1 ? 35 : 5;
      setTimeout(() => {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ data: { status: 'ok' } }));
      }, delayMs);
    });

    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    const url = `http://127.0.0.1:${port}/api/v1/health`;

    try {
      const report = await runColdStartSuite([{ name: 'sumoyaki-backend', url }], { timeoutMs: 2000 });
      expect(report).toHaveLength(1);
      expect(report[0].coldOk).toBe(true);
      expect(report[0].warmOk).toBe(true);
      expect(report[0].coldStatus).toBe(200);
      expect(report[0].coldMs).toBeGreaterThanOrEqual(20);
      expect(report[0].warmMs).toBeLessThan(report[0].coldMs + 50);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('menangani timeout tanpa crash dan menandai timedOut=true', async () => {
    const server = http.createServer((req, res) => {
      // sengaja tidak membalas sebelum timeout
    });

    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    const url = `http://127.0.0.1:${port}/api/v1/health`;

    try {
      const result = await probeHealthEndpoint('sumoyaki-ai-service', url, { timeoutMs: 50 });
      expect(result.ok).toBe(false);
      expect(result.timedOut).toBe(true);
      expect(result.error).toContain('Timeout');
    } finally {
      server.closeAllConnections?.();
      await new Promise((resolve) => server.close(resolve));
    }
  });
});
