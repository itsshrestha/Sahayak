import { AppError } from '../utils/AppError.js';
import { fail } from '../utils/apiResponse.js';

export function notFoundHandler(req, res) {
  return fail(res, {
    status: 404,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
    error: 'NOT_FOUND',
  });
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof AppError) {
    return fail(res, {
      status: err.status,
      message: err.message,
      error: err.error,
    });
  }

  if (err.name === 'ZodError') {
    const first =
      err.issues?.[0]?.message || err.errors?.[0]?.message || 'Validation failed';
    return fail(res, {
      status: 422,
      message: first,
      error: 'VALIDATION_ERROR',
    });
  }

  console.error('[error]', err);

  return fail(res, {
    status: 500,
    message: 'Something went wrong. Please try again later.',
    error: 'INTERNAL_SERVER_ERROR',
  });
}
