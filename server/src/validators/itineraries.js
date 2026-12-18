import { z } from 'zod';

export const createItinerarySchema = z
  .object({
    packageId: z.coerce.number().int().positive('Please select a package'),
    title: z
      .string()
      .trim()
      .min(2, 'Title must be at least 2 characters')
      .max(80, 'Title must be at most 80 characters'),
  })
  .strict();

export const itineraryItemSchema = z
  .object({
    dayNumber: z.coerce.number().int().min(1, 'Day number must be at least 1'),
    title: z
      .string()
      .trim()
      .min(2, 'Title must be at least 2 characters')
      .max(80, 'Title must be at most 80 characters'),
    notes: z.string().trim().max(300, 'Notes must be at most 300 characters').optional().nullable(),
    sortOrder: z.coerce.number().int().min(0).max(1000).optional(),
  })
  .strict();
