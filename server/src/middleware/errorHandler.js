import { ZodError } from 'zod';
import { sendResponse } from '../utils/response.js';

export const errorHandler = (err, req, res, _next) => {
  if (err instanceof ZodError) {
    return sendResponse(res, 400, {
      error: 'Validation Error',
      data: err.errors,
    });
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  return sendResponse(res, statusCode, {
    error: message,
  });
};
