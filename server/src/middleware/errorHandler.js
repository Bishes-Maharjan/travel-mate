import { ZodError } from 'zod';
import { AppError } from '../utils/errors.js';

function formatZodFields(zodError) {
  const fields = {};
  for (const issue of zodError.issues) {
    const key = issue.path.length > 0 ? issue.path.join('.') : '_root';
    if (!fields[key]) {
      fields[key] = issue.message;
    }
  }
  return fields;
}

export function errorHandler(err, req, res, _next) {
  if (err instanceof AppError) {
    const payload = { code: err.code, message: err.message };
    if (err.fields) payload.fields = err.fields;
    return res.status(err.status).json({ error: payload });
  }

  if (err instanceof ZodError) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Validation failed',
        fields: formatZodFields(err),
      },
    });
  }

  if (err?.code === 'P2002') {
    const target = Array.isArray(err.meta?.target) ? err.meta.target.join(', ') : 'field';
    return res.status(409).json({
      error: {
        code: 'UNIQUE_CONSTRAINT',
        message: `A record with this ${target} already exists`,
      },
    });
  }

  if (err?.code === 'P2025') {
    return res.status(404).json({
      error: {
        code: 'NOT_FOUND',
        message: 'Requested record was not found',
      },
    });
  }

  if (err?.name === 'JsonWebTokenError' || err?.name === 'TokenExpiredError') {
    return res.status(401).json({
      error: {
        code: 'INVALID_TOKEN',
        message: 'Invalid or expired authentication token',
      },
    });
  }

  console.error('Unhandled error:', err);
  return res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred',
    },
  });
}
