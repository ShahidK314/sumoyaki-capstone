import { performance } from 'node:perf_hooks';
import { pathToFileURL } from 'node:url';

/**
 * Mengukur waktu respons endpoint health check untuk memantau cold start vs warm request.
 * Tidak mengubah nilai timeout Q-28 yang masih berstatus USULAN.
 */
export async function probeHealthEndpoint(name, url, { fetchImpl = fetch, timeoutMs = 90000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const startedAt = performance.now();

  try {
    const response = await fetchImpl(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    const durationMs = Math.round((performance.now() - startedAt) * 100) / 100;
    return {
      service: name,
      url,
      ok: response.ok,
      status: response.status,
      durationMs,
      timedOut: false,
      error: response.ok ? null : `HTTP ${response.status}`,
    };
  } catch (err) {
    const durationMs = Math.round((performance.now() - startedAt) * 100) / 100;
    const timedOut = err?.name === 'AbortError';
    return {
      service: name,
      url,
      ok: false,
      status: null,
      durationMs,
      timedOut,
      error: timedOut ? `Timeout after ${timeoutMs}ms` : err?.message || 'Request failed',
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function runColdStartSuite(targets, options = {}) {
  const results = [];
  for (const target of targets) {
    const cold = await probeHealthEndpoint(target.name, target.url, options);
    const warm = await probeHealthEndpoint(target.name, target.url, options);
    results.push({
      service: target.name,
      url: target.url,
      coldMs: cold.durationMs,
      coldOk: cold.ok,
      coldStatus: cold.status,
      coldError: cold.error,
      warmMs: warm.durationMs,
      warmOk: warm.ok,
      warmStatus: warm.status,
      warmError: warm.error,
    });
  }
  return results;
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--backend-url' && argv[i + 1]) {
      args.backendUrl = argv[i + 1];
      i += 1;
    } else if (argv[i] === '--ai-url' && argv[i + 1]) {
      args.aiUrl = argv[i + 1];
      i += 1;
    } else if (argv[i] === '--timeout-ms' && argv[i + 1]) {
      args.timeoutMs = Number(argv[i + 1]);
      i += 1;
    }
  }
  return args;
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const args = parseArgs(process.argv.slice(2));
  const backendUrl = args.backendUrl || process.env.BACKEND_HEALTH_URL || 'http://localhost:3000/api/v1/health';
  const aiUrl = args.aiUrl || process.env.AI_HEALTH_URL || '';
  const timeoutMs = Number.isFinite(args.timeoutMs) && args.timeoutMs > 0 ? args.timeoutMs : 90000;

  const targets = [{ name: 'sumoyaki-backend', url: backendUrl }];
  if (aiUrl) {
    targets.push({ name: 'sumoyaki-ai-service', url: aiUrl });
  }

  const report = await runColdStartSuite(targets, { timeoutMs });
  console.log(JSON.stringify({ measuredAt: new Date().toISOString(), timeoutMs, report }, null, 2));
}
