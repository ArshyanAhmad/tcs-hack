import { z } from 'zod';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/response.js';
import * as itemsService from '../services/items.service.js';

const idParamSchema = z.object({
  id: z.string().trim().min(1, 'Item ID is required'),
});

const querySchema = z.object({
  search: z.string().optional(),
});

const createItemSchema = z.object({
  title: z
    .string({ required_error: 'Title is required' })
    .trim()
    .min(1, 'Title cannot be empty'),
  description: z.string().optional(),
  status: z
    .enum(['active', 'done'], {
      errorMap: () => ({ message: "Status must be either 'active' or 'done'" }),
    })
    .optional()
    .default('active'),
});

const updateItemSchema = z
  .object({
    title: z.string().trim().min(1, 'Title cannot be empty').optional(),
    description: z.string().optional(),
    status: z
      .enum(['active', 'done'], {
        errorMap: () => ({ message: "Status must be either 'active' or 'done'" }),
      })
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field (title, description, or status) must be provided for update',
  });

export const getItems = asyncHandler(async (req, res) => {
  const query = querySchema.parse(req.query);
  const items = await itemsService.getAllItems(query);
  return sendResponse(res, 200, { data: items });
});

export const getItemById = asyncHandler(async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const item = await itemsService.getItemById(id);

  if (!item) {
    return sendResponse(res, 404, { error: 'Item not found' });
  }

  return sendResponse(res, 200, { data: item });
});

export const createItem = asyncHandler(async (req, res) => {
  const validatedData = createItemSchema.parse(req.body);
  const newItem = await itemsService.createItem(validatedData);
  return sendResponse(res, 201, { data: newItem });
});

export const updateItem = asyncHandler(async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const validatedData = updateItemSchema.parse(req.body);
  const updatedItem = await itemsService.updateItem(id, validatedData);

  if (!updatedItem) {
    return sendResponse(res, 404, { error: 'Item not found' });
  }

  return sendResponse(res, 200, { data: updatedItem });
});

export const deleteItem = asyncHandler(async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const deletedItem = await itemsService.deleteItem(id);

  if (!deletedItem) {
    return sendResponse(res, 404, { error: 'Item not found' });
  }

  return sendResponse(res, 200, {
    data: { message: 'Item deleted successfully', id: deletedItem.id },
  });
});
