import pg from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import { loadEnv } from '../config/env.js';

const { Pool } = pg;

let singleton = null;

/**
 * Determine whether SSL should be enabled for the PostgreSQL pool.
 * Supabase connections require SSL; local dev databases without sslmode do not.
 */
export function resolvePoolSsl(connectionString) {
  if (!connectionString || typeof connectionString !== 'string') {
    return undefined;
  }

  const lower = connectionString.toLowerCase();
  const isLocal =
    lower.includes('localhost') || lower.includes('127.0.0.1') || lower.includes('::1');
  const requiresSsl =
    lower.includes('sslmode=require') ||
    lower.includes('sslmode=verify-full') ||
    lower.includes('sslmode=verify-ca') ||
    lower.includes('.supabase.co') ||
    lower.includes('.supabase.com');

  if (requiresSsl || !isLocal) {
    return { rejectUnauthorized: false };
  }

  return undefined;
}

/**
 * Create a PrismaClient 7.x instance backed by @prisma/adapter-pg and pg.Pool.
 */
export function createPrismaClient({
  connectionString = loadEnv().databaseUrl,
  poolOptions = {},
  log = undefined,
} = {}) {
  if (!connectionString) {
    throw new Error('DATABASE_URL belum dikonfigurasi untuk koneksi Prisma ke Supabase.');
  }

  const ssl = poolOptions.ssl !== undefined ? poolOptions.ssl : resolvePoolSsl(connectionString);
  const pool = new Pool({
    connectionString,
    ...(ssl !== undefined ? { ssl } : {}),
    max: poolOptions.max ?? 10,
    idleTimeoutMillis: poolOptions.idleTimeoutMillis ?? 30000,
    connectionTimeoutMillis: poolOptions.connectionTimeoutMillis ?? 10000,
    ...poolOptions,
  });
  pool.on('error', () => {
    // Prevent unhandled pool error events when Supabase transaction pooler recycles idle sockets.
  });

  const adapter = new PrismaPg(pool);
  const client = new PrismaClient({
    adapter,
    ...(log ? { log } : {}),
  });

  return { client, pool, adapter };
}

/**
 * Return the shared singleton PrismaClient instance.
 */
export function getPrismaClient() {
  if (!singleton) {
    singleton = createPrismaClient();
  }
  return singleton.client;
}

/**
 * Gracefully close both PrismaClient and the underlying pg.Pool.
 */
export async function disconnectPrisma() {
  if (!singleton) return;
  const current = singleton;
  singleton = null;
  await current.client.$disconnect();
  await current.pool.end();
}
