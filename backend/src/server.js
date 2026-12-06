import { loadEnv, getSafeConfigSummary } from './config/env.js';
import { getPrismaClient, disconnectPrisma } from './db/prisma.js';
import { createApp } from './app.js';

const config = loadEnv();
const db = config.databaseUrl ? getPrismaClient() : null;
const app = createApp({ db });

const server = app.listen(config.port, '0.0.0.0', () => {
  console.log('Sumoyaki backend listening', getSafeConfigSummary(config));
});

async function shutdown(signal) {
  console.log(`Received ${signal}, shutting down gracefully...`);
  server.close(async () => {
    try {
      await disconnectPrisma();
    } catch (err) {
      console.error('Error disconnecting Prisma:', err?.message || err);
    }
    process.exit(0);
  });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
