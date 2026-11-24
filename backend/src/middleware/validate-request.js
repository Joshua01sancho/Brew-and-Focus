import { HttpError } from '../errors/http-error.js';

/** Validate a Zod-compatible schema with { params, query, body } keys. */
export function validateRequest(schema) {
  return (request, response, next) => {
    const result = schema.safeParse({
      params: request.params,
      query: request.query,
      body: request.body,
    });

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      }));
      return next(new HttpError(400, 'VALIDATION_ERROR', 'Request validation failed.', details));
    }

    response.locals.validated = result.data;
    return next();
  };
}
