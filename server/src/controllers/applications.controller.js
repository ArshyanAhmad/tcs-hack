import { z } from 'zod';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/response.js';
import * as applicationsService from '../services/applications.service.js';

const createApplicationSchema = z.object({
  title: z
    .string({ required_error: 'Title is required' })
    .trim()
    .min(1, 'Title cannot be empty'),
  branch: z
    .string({ required_error: 'Branch is required' })
    .trim()
    .min(1, 'Branch cannot be empty'),
  description: z
    .string({ required_error: 'Description is required' })
    .trim()
    .min(1, 'Description cannot be empty'),
  ai_technique: z
    .string({ required_error: 'AI technique is required' })
    .trim()
    .min(1, 'AI technique cannot be empty'),
});

const searchSchema = z.object({
  branch: z
    .string({ required_error: 'Branch is required' })
    .trim()
    .min(1, 'Branch cannot be empty'),
  topic: z
    .string({ required_error: 'Topic is required' })
    .trim()
    .min(1, 'Topic cannot be empty'),
});

export const getApplications = asyncHandler(async (_req, res) => {
  const data = await applicationsService.getAllApplications();
  return sendResponse(res, 200, { data });
});

export const createApplication = asyncHandler(async (req, res) => {
  const validatedBody = createApplicationSchema.parse(req.body);
  const data = await applicationsService.createApplication(validatedBody);
  return sendResponse(res, 201, { data });
});

export const searchApplications = asyncHandler(async (req, res) => {
  const validatedBody = searchSchema.parse(req.body);
  const data = await applicationsService.searchApplications(validatedBody);
  return sendResponse(res, 200, { data });
});
