import { randomUUID } from 'node:crypto';
import pinoHttp from 'pino-http';
import { logger } from '../lib/logger.js';

export const requestLogger = pinoHttp({
  logger,
  genReqId: () => randomUUID(),
  serializers: {
    req(request) {
      return {
        id: request.id,
        method: request.method,
        path: new URL(request.url, 'http://localhost').pathname,
      };
    },
    res(response) {
      return { statusCode: response.statusCode };
    },
  },
});
