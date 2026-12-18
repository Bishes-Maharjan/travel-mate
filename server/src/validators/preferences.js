import { z } from 'zod';
import { ALLOWED_ACTIVITIES, ALLOWED_INTERESTS, TRAVEL_STYLES } from '../config/constants.js';

export const preferenceSchema = z
  .object({
    budgetMin: z.coerce.number().int().min(0, 'Minimum budget must be 0 or more'),
    budgetMax: z.coerce
      .number()
      .int()
      .min(0)
      .max(1000000, 'Maximum budget cannot exceed NPR 1,000,000'),
    durationDays: z.coerce.number().int().min(1).max(30, 'Duration must be between 1 and 30 days'),
    interests: z.array(z.enum(ALLOWED_INTERESTS)).default([]),
    activities: z.array(z.enum(ALLOWED_ACTIVITIES)).default([]),
    travelStyle: z.enum(TRAVEL_STYLES),
    preferredMonth: z.coerce.number().int().min(1).max(12).nullable().optional(),
  })
  .strict()
  .refine((data) => data.budgetMax >= data.budgetMin, {
    message: 'Maximum budget must be greater than or equal to minimum budget',
    path: ['budgetMax'],
  });
