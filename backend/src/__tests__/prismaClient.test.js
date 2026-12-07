import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { createPrismaClient, resolvePoolSsl } from '../db/prisma.js';

describe('Konfigurasi Prisma Client 7.x (@prisma/adapter-pg + pg)', () => {
  it('mengaktifkan SSL untuk koneksi Supabase dan menonaktifkan untuk localhost tanpa sslmode', () => {
    expect(
      resolvePoolSsl('postgresql://postgres:pass@db.xyz.supabase.co:5432/postgres?sslmode=require')
    ).toEqual({ rejectUnauthorized: false });
    expect(resolvePoolSsl('postgresql://postgres:pass@localhost:5432/sumoyaki')).toBeUndefined();
  });

  it('menolak pembuatan client jika DATABASE_URL kosong', () => {
    expect(() => createPrismaClient({ connectionString: '' })).toThrow(/DATABASE_URL/i);
  });

  it('menginisialisasi PrismaClient 7.x dengan PrismaPg adapter dan model domain Sumoyaki', async () => {
    const { client, pool } = createPrismaClient({
      connectionString:
        'postgresql://postgres:secret@db.projectref.supabase.co:5432/postgres?sslmode=require',
    });

    try {
      expect(typeof client.$transaction).toBe('function');
      expect(client.order).toBeDefined();
      expect(client.orderItem).toBeDefined();
      expect(client.orderStatusLog).toBeDefined();
      expect(client.adminUser).toBeDefined();
      expect(client.aiExtractionDraft).toBeDefined();
    } finally {
      await client.$disconnect();
      await pool.end();
    }
  });

  it('menyediakan skema & migrasi awal PRD tanpa kolom harga maupun tabel order_item_toppings', () => {
    const schemaPath = path.resolve(process.cwd(), 'prisma/schema.prisma');
    const migrationPath = path.resolve(process.cwd(), 'prisma/migrations/0001_init/migration.sql');

    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    const migrationSql = fs.readFileSync(migrationPath, 'utf8');

    for (const tableName of [
      'admin_users',
      'orders',
      'order_items',
      'order_status_logs',
      'ai_extraction_drafts',
    ]) {
      expect(schemaSql).toContain(`@@map("${tableName}")`);
      expect(migrationSql).toContain(`CREATE TABLE "${tableName}"`);
    }

    expect(migrationSql).toContain('"fulfillment_date" DATE NOT NULL');
    expect(migrationSql).toContain('CREATE UNIQUE INDEX "orders_order_code_key"');
    expect(migrationSql).toContain('CREATE UNIQUE INDEX "ai_extraction_drafts_confirmed_order_id_key"');
    expect(migrationSql).toContain("CREATE TYPE \"ToppingOption\" AS ENUM ('OCTOPUS', 'KEJU', 'CAMPUR')");

    expect(schemaSql).not.toMatch(/price_per_box|total_price|order_item_toppings|POLOS|SOSIS/i);
    expect(migrationSql).not.toMatch(/price_per_box|total_price|order_item_toppings|POLOS|SOSIS/i);
  });
});
