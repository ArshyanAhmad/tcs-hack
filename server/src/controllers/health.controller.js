import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/response.js';
import * as healthService from '../services/health.service.js';

export const getHealth = asyncHandler(async (_req, res) => {
  const healthData = healthService.getHealthStatus();
  return sendResponse(res, 200, { data: healthData });
});
