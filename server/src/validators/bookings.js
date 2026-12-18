import { z } from 'zod';

const NEPALI_MOBILE_REGEX = /^(\+977)?(98|97)\d{8}$/;

export const createBookingSchema = z
  .object({
    departureId: z.coerce.number().int().positive('Please select a valid departure'),
    travelers: z.coerce.number().int().min(1, 'At least 1 traveler required').max(10, 'Maximum 10 travelers per booking'),
    contactPhone: z
      .string()
      .trim()
      .regex(NEPALI_MOBILE_REGEX, 'Enter a valid Nepali mobile number (98/97 + 8 digits, optional +977)'),
    notes: z.string().trim().max(300, 'Notes must be at most 300 characters').optional().nullable(),
    itineraryId: z.coerce.number().int().positive().optional().nullable(),
  })
  .strict();
