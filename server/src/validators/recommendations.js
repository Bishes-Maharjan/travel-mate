import { z } from 'zod';

export const recommendationRequestSchema = z
  .object({
    travelers: z.coerce.number().int().min(1).max(10).default(1),
    dateFrom: z.coerce.date().optional(),
    dateTo: z.coerce.date().optional(),
  })
  .strict()
  .refine(
    (data) => {
      if (data.dateFrom && data.dateTo) {
        return data.dateTo.getTime() >= data.dateFrom.getTime();
      }
      return true;
    },
    {
      message: 'End date must be on or after start date',
      path: ['dateTo'],
    }
  );
