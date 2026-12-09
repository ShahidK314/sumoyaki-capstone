import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildOpenApiSpec } from '../src/docs/openapi.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_OUTPUT = path.resolve(__dirname, '../openapi.json');

export function exportOpenApiSpec(outputPath = DEFAULT_OUTPUT) {
  const spec = buildOpenApiSpec();
  const serialized = `${JSON.stringify(spec, null, 2)}\n`;
  fs.writeFileSync(outputPath, serialized, 'utf8');
  return outputPath;
}

const isEntryPoint =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isEntryPoint) {
  const target = process.argv[2] ? path.resolve(process.argv[2]) : DEFAULT_OUTPUT;
  const written = exportOpenApiSpec(target);
  console.log(`OpenAPI specification exported to ${written}`);
}
