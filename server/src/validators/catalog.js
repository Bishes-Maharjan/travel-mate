import { z } from 'zod';
import { DESTINATION_CATEGORIES, TRAVEL_STYLES } from '../config/constants.js';

export const listDestinationsQuerySchema = z
  .object({
    q: z.string().trim().max(100).optional(),
    category: z.enum(DESTINATION_CATEGORIES).optional(),
  })
  .strict();

export const listPackagesQuerySchema = z
  .object({
    q: z.string().trim().max(100).optional(),
    category: z.enum(DESTINATION_CATEGORIES).optional(),
    minPrice: z.coerce.number().int().min(0).optional(),
    maxPrice: z.coerce.number().int().min(0).optional(),
    minDays: z.coerce.number().int().min(1).max(30).optional(),
    maxDays: z.coerce.number().int().min(1).max(30).optional(),
    travelStyle: z.enum(TRAVEL_STYLES).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(12),
  })
  .strict();
