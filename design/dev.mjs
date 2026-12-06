// Dev helper: node design/dev.mjs [script.json] [out.figcraft] -> run, then export one PNG folder per page.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
const [script = 'design/test.json', out = 'design/test.figcraft'] = process.argv.slice(2);
const cli = (args) => spawnSync('figcraft-cli', args, { encoding: 'utf8', maxBuffer: 1 << 28 });
const r = cli(['run', script, '--out', out]);
for (const l of (r.stdout || '').split('\n')) if (l.includes('"ok":false')) console.log(l.slice(0, 900));
if (r.status) console.log((r.stderr || '').slice(0, 900));
fs.rmSync('design/preview', { recursive: true, force: true });
const info = cli(['info', out]).stdout;
const pages = [...info.matchAll(/^page \d+ "(.+?)"/gm)].map((m) => m[1]);
for (const p of pages) cli(['export', out, '--page', p, '--out', `design/preview/${p.replace(/[^A-Za-z0-9]/g, '_')}`]);
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]));
console.log(walk('design/preview').join('\n'));
