import { z } from 'zod';
import {
  ALLOWED_ACTIVITIES,
  ALLOWED_INTERESTS,
  DESTINATION_CATEGORIES,
  TRAVEL_STYLES,
} from './constants.js';

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Name must be at least 2 characters')
      .max(60, 'Name must be at most 60 characters'),
    email: z.string().trim().toLowerCase().email('Please enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Za-z]/, 'Password must contain at least 1 letter')
      .regex(/[0-9]/, 'Password must contain at least 1 number'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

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
    preferredMonth: z
      .union([z.literal(''), z.coerce.number().int().min(1).max(12)])
      .transform((val) => (val === '' ? null : val))
      .nullable()
      .optional(),
  })
  .refine((data) => data.budgetMax >= data.budgetMin, {
    message: 'Maximum budget must be greater than or equal to minimum budget',
    path: ['budgetMax'],
  });

export const bookingSchema = z.object({
  departureId: z.coerce.number().int().positive('Please select a departure'),
  travelers: z.coerce
    .number()
    .int()
    .min(1, 'At least 1 traveler required')
    .max(10, 'Maximum 10 travelers per booking'),
  contactPhone: z
    .string()
    .trim()
    .regex(/^(\+977)?(98|97)\d{8}$/, 'Enter a valid Nepali mobile (98/97 + 8 digits, optional +977)'),
  notes: z.string().trim().max(300, 'Notes must be at most 300 characters').optional(),
  itineraryId: z
    .union([z.literal(''), z.coerce.number().int().positive()])
    .transform((val) => (val === '' ? undefined : val))
    .optional(),
});

export const itineraryCreateSchema = z.object({
  packageId: z.coerce.number().int().positive('Please select a package'),
  title: z
    .string()
    .trim()
    .min(2, 'Title must be at least 2 characters')
    .max(80, 'Title must be at most 80 characters'),
});

export function buildItineraryItemSchema(maxDays) {
  return z.object({
    dayNumber: z.coerce
      .number()
      .int()
      .min(1, 'Day must be at least 1')
      .max(maxDays, `Day must be at most ${maxDays}`),
    title: z
      .string()
      .trim()
      .min(2, 'Title must be at least 2 characters')
      .max(80, 'Title must be at most 80 characters'),
    notes: z.string().trim().max(300, 'Notes must be at most 300 characters').optional(),
  });
}

export const adminDestinationSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(1000),
  category: z.enum(DESTINATION_CATEGORIES),
  region: z.string().trim().min(2, 'Region is required').max(60),
  activities: z.array(z.enum(ALLOWED_ACTIVITIES)).min(1, 'Select at least one activity'),
  imageUrl: z.string().trim().url('Enter a valid URL'),
  isActive: z.boolean().default(true),
});

export const adminPackageSchema = z.object({
  destinationId: z.coerce.number().int().positive('Select a destination'),
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(120),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(1500),
  pricePerPerson: z.coerce.number().int().positive('Price must be > 0').max(1000000),
  durationDays: z.coerce.number().int().min(1).max(30, 'Duration must be 1 to 30 days'),
  inclusionsText: z.string().trim().min(2, 'Add at least one inclusion (comma or newline separated)'),
  interests: z.array(z.enum(ALLOWED_INTERESTS)).min(1, 'Select at least one interest'),
  activities: z.array(z.enum(ALLOWED_ACTIVITIES)).min(1, 'Select at least one activity'),
  travelStyle: z.enum(TRAVEL_STYLES),
  seasonMonths: z.array(z.coerce.number().int().min(1).max(12)).min(1, 'Select at least one month'),
  isActive: z.boolean().default(true),
});

export const adminDepartureSchema = z.object({
  startDate: z
    .string()
    .min(1, 'Start date is required')
    .refine((val) => new Date(val).getTime() > Date.now(), 'Departure date must be in the future'),
  capacity: z.coerce.number().int().min(1, 'Min capacity 1').max(100, 'Max capacity 100'),
});
