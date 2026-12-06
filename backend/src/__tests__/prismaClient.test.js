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
});
