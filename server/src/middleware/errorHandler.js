import { ZodError } from 'zod';
import { sendResponse } from '../utils/response.js';

export const errorHandler = (err, req, res, _next) => {
  if (err instanceof ZodError) {
    const formattedError = err.errors
      .map((e) => (e.path.length > 0 ? `${e.path.join('.')}: ${e.message}` : e.message))
      .join(', ');

    return sendResponse(res, 400, {
      error: formattedError || 'Validation Error',
      data: err.errors,
    });
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  return sendResponse(res, statusCode, {
    error: message,
  });
};
