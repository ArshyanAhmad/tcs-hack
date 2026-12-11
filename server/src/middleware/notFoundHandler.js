import { sendResponse } from '../utils/response.js';

export const notFoundHandler = (req, res, _next) => {
  return sendResponse(res, 404, {
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};
