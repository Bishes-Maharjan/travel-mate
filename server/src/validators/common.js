import { z } from 'zod';

export const idParamSchema = z
  .object({
    id: z.coerce.number().int().positive('ID must be a positive integer'),
  })
  .strict();

export const nestedItemParamsSchema = z
  .object({
    id: z.coerce.number().int().positive('ID must be a positive integer'),
    itemId: z.coerce.number().int().positive('Item ID must be a positive integer'),
  })
  .strict();

export const paginationQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(12),
  })
  .strict();
