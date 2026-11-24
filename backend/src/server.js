import { app } from './app.js';
import { env } from './config/env.js';
import { prisma } from './db/client.js';
import { logger } from './lib/logger.js';

const server = app.listen(env.API_PORT, '127.0.0.1', () => {
  logger.info({ port: env.API_PORT }, 'Brew & Focus API listening');
});

server.on('error', (error) => {
  logger.fatal({ errorCode: error.code ?? 'unknown' }, 'API server failed to start');
  process.exitCode = 1;
});

let shuttingDown = false;
async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  logger.info({ signal }, 'API server shutting down');

  server.close(async (error) => {
    if (error) {
      logger.error({ errorCode: error.code ?? 'unknown' }, 'HTTP server did not close cleanly');
      process.exitCode = 1;
    }
    await prisma.$disconnect();
  });
}

process.once('SIGINT', () => void shutdown('SIGINT'));
process.once('SIGTERM', () => void shutdown('SIGTERM'));
