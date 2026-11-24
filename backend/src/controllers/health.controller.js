import { logger } from '../lib/logger.js';
import { checkDatabase } from '../services/health.service.js';

export function live(request, response) {
  response.status(200).json({ status: 'ok' });
}

export async function ready(request, response) {
  try {
    await checkDatabase();
    return response.status(200).json({ status: 'ready', checks: { database: 'ok' } });
  } catch (error) {
    logger.warn({ requestId: request.id, errorCode: error?.code ?? 'unknown' }, 'Database readiness check failed');
    return response.status(503).json({
      status: 'not_ready',
      checks: { database: 'unavailable' },
      requestId: request.id,
    });
  }
}
