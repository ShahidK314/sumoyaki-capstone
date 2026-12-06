import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_ROOT = path.resolve(__dirname, '../..');
const REPO_ROOT = path.resolve(BACKEND_ROOT, '..');

describe('Supabase setup & Data Science read-only configuration', () => {
  it('defines a read-only PostgreSQL role and PII-free analytics view in SQL', () => {
    const sqlPath = path.join(BACKEND_ROOT, 'prisma/sql/data_science_readonly.sql');
    expect(fs.existsSync(sqlPath)).toBe(true);

    const sql = fs.readFileSync(sqlPath, 'utf8');
    expect(sql).toContain('sumoyaki_ds_readonly');
    expect(sql).toContain('CREATE OR REPLACE VIEW public.v_ds_order_items');
    expect(sql).toContain('topping_option');
    expect(sql).toContain('box_quantity');
    expect(sql).toContain('pieces_per_box');
    expect(sql).toContain('REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.orders FROM sumoyaki_ds_readonly');
    expect(sql).toContain('REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.order_items FROM sumoyaki_ds_readonly');
    const viewMatch = sql.match(/CREATE OR REPLACE VIEW public\.v_ds_order_items AS[\s\S]*?;/);
    expect(viewMatch).not.toBeNull();
    expect(viewMatch[0]).not.toMatch(/customer_name|customer_whatsapp|raw_text|admin_users/);
    expect(sql).toContain('<GANTI_PASSWORD_KUAT_BACA_SAJA>');
  });

  it('documents manual backup, recovery, and free-tier pause constraints without committing real secrets', () => {
    const setupDocPath = path.join(BACKEND_ROOT, 'SUPABASE_SETUP.md');
    expect(fs.existsSync(setupDocPath)).toBe(true);

    const doc = fs.readFileSync(setupDocPath, 'utf8');
    expect(doc).toContain('pg_dump');
    expect(doc).toContain('pg_restore');
    expect(doc).toContain('permission denied');
    expect(doc).toContain('sumoyaki_ds_readonly');

    const readme = fs.readFileSync(path.join(REPO_ROOT, 'README.md'), 'utf8');
    expect(readme).toContain('SUPABASE_SETUP.md');

    const dsEnvExample = fs.readFileSync(path.join(REPO_ROOT, 'data-science/.env.example'), 'utf8');
    expect(dsEnvExample).toContain('DATA_SCIENCE_DATABASE_URL=');
    expect(dsEnvExample).toContain('CHANGE_ME');
  });

  it('keeps DATABASE_URL and Supabase credentials out of frontend', () => {
    const frontendSrcDir = path.join(REPO_ROOT, 'frontend/src');
    if (!fs.existsSync(frontendSrcDir)) return;

    const files = fs.readdirSync(frontendSrcDir, { recursive: true });
    for (const rel of files) {
      const fullPath = path.join(frontendSrcDir, String(rel));
      if (fs.statSync(fullPath).isFile()) {
        const content = fs.readFileSync(fullPath, 'utf8');
        expect(content).not.toContain('DATABASE_URL');
        expect(content).not.toContain('sumoyaki_ds_readonly');
      }
    }
  });
});
