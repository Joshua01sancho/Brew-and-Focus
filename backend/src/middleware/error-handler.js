import { logger } from '../lib/logger.js';
import { HttpError } from '../errors/http-error.js';

export function errorHandler(error, request, response, next) {
  if (response.headersSent) {
    return next(error);
  }

  const bodyParserError = error?.type === 'entity.parse.failed';
  const bodyTooLarge = error?.type === 'entity.too.large';
  const statusCode = error instanceof HttpError
    ? error.statusCode
    : bodyParserError
      ? 400
      : bodyTooLarge
        ? 413
        : 500;
  const isExpected = error instanceof HttpError || bodyParserError || bodyTooLarge;
  const code = error instanceof HttpError
    ? error.code
    : bodyParserError
      ? 'INVALID_JSON'
      : bodyTooLarge
        ? 'PAYLOAD_TOO_LARGE'
        : 'INTERNAL_SERVER_ERROR';
  const message = error instanceof HttpError
    ? error.message
    : bodyParserError
      ? 'Request body contains invalid JSON.'
      : bodyTooLarge
        ? 'Request body exceeds the allowed size.'
        : 'An unexpected error occurred.';

  if (!isExpected) {
    logger.error({ requestId: request.id, errorName: error?.name ?? 'Error' }, 'Unhandled request error');
  }

  const payload = { error: { code, message, requestId: request.id } };
  if (error instanceof HttpError && error.details) {
    payload.error.details = error.details;
  }

  return response.status(statusCode).json(payload);
}
