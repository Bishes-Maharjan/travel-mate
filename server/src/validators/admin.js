import { z } from 'zod';
import {
  ALLOWED_ACTIVITIES,
  ALLOWED_INTERESTS,
  BOOKING_STATUSES,
  DESTINATION_CATEGORIES,
  TRAVEL_STYLES,
} from '../config/constants.js';

export const adminDestinationSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
    description: z.string().trim().min(10, 'Description must be at least 10 characters').max(1000),
    category: z.enum(DESTINATION_CATEGORIES),
    region: z.string().trim().min(2).max(60),
    activities: z.array(z.enum(ALLOWED_ACTIVITIES)).min(1, 'Select at least one activity'),
    imageUrl: z.string().trim().url('Image URL must be a valid URL'),
    isActive: z.boolean().optional(),
  })
  .strict();

export const adminPackageSchema = z
  .object({
    destinationId: z.coerce.number().int().positive(),
    title: z.string().trim().min(3, 'Title must be at least 3 characters').max(120),
    description: z.string().trim().min(10, 'Description must be at least 10 characters').max(1500),
    pricePerPerson: z.coerce.number().int().positive('Price must be greater than 0').max(1000000),
    durationDays: z.coerce.number().int().min(1).max(30, 'Duration must be 1 to 30 days'),
    inclusions: z.array(z.string().trim().min(1).max(120)).min(1, 'Add at least one inclusion'),
    interests: z.array(z.enum(ALLOWED_INTERESTS)).min(1, 'Select at least one interest'),
    activities: z.array(z.enum(ALLOWED_ACTIVITIES)).min(1, 'Select at least one activity'),
    travelStyle: z.enum(TRAVEL_STYLES),
    seasonMonths: z
      .array(z.coerce.number().int().min(1).max(12))
      .min(1, 'Select at least one season month'),
    isActive: z.boolean().optional(),
  })
  .strict();

export const adminDepartureSchema = z
  .object({
    startDate: z.coerce.date().refine((d) => d.getTime() > Date.now(), {
      message: 'Departure date must be in the future',
    }),
    capacity: z.coerce.number().int().min(1).max(100, 'Capacity must be between 1 and 100'),
  })
  .strict();

export const packageDepartureParamsSchema = z
  .object({
    id: z.coerce.number().int().positive(),
    departureId: z.coerce.number().int().positive(),
  })
  .strict();

export const adminBookingsQuerySchema = z
  .object({
    status: z.enum(BOOKING_STATUSES).optional(),
  })
  .strict();

export const adminBookingStatusSchema = z
  .object({
    status: z.enum(['CONFIRMED', 'CANCELLED']),
  })
  .strict();

export const adminUserActiveSchema = z
  .object({
    isActive: z.boolean(),
  })
  .strict();
