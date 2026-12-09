import { loadEnv, getSafeConfigSummary, redactSecrets } from './config/env.js';
import { getPrismaClient, disconnectPrisma } from './db/prisma.js';
import { createApp } from './app.js';
import { createInMemorySessionStore } from './services/sessionStore.js';
import { startRetentionCleanupScheduler } from './services/aiDraftRetentionService.js';
import { createSafeLogger } from './utils/piiRedaction.js';

const config = loadEnv();
const db = config.databaseUrl ? getPrismaClient() : null;
const sessionStore = createInMemorySessionStore({ ttlHours: config.session.ttlHours });
const logger = createSafeLogger();
const retentionScheduler = db ? startRetentionCleanupScheduler({ db, logger }) : null;
const app = createApp({ db, sessionStore, envConfig: config });

const server = app.listen(config.port, '0.0.0.0', () => {
  logger.info('Sumoyaki backend listening', getSafeConfigSummary(config));
});

async function shutdown(signal) {
  logger.info(`Received ${signal}, shutting down gracefully...`);
  retentionScheduler?.stop();
  server.close(async () => {
    try {
      await disconnectPrisma();
    } catch (err) {
      logger.error('Error disconnecting Prisma:', redactSecrets(err?.message || 'Unknown error'));
    }
    process.exit(0);
  });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
