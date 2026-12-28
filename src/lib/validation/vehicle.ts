import { z } from 'zod';
import {
  BODY_STYLE_OPTIONS,
  DRIVETRAIN_OPTIONS,
  FUEL_TYPE_OPTIONS,
  TRANSMISSION_OPTIONS,
  VEHICLE_CONDITIONS,
  VEHICLE_STATUSES,
} from '@/types/vehicle';

const CURRENT_MAX_YEAR = new Date().getFullYear() + 2;

const safeImageUrlSchema = z
  .string()
  .trim()
  .min(1, 'Image URL is required')
  .max(2048, 'Image URL is too long')
  .refine((value) => {
    if (value.startsWith('/')) return true;
    try {
      const parsed = new URL(value);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      return false;
    }
  }, 'Image URL must be a valid HTTP(S) URL or root-relative path');

const optionalCarfaxUrlSchema = z
  .string()
  .trim()
  .max(2048, 'CarFax URL is too long')
  .refine((value) => {
    if (!value) return true;
    try {
      const parsed = new URL(value);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      return false;
    }
  }, 'CarFax URL must be a valid https:// link')
  .default('');

export const vehicleImageSchema = z.object({
  url: safeImageUrlSchema,
  alt: z.string().trim().max(240).default(''),
  storagePath: z.string().trim().max(500).optional(),
  width: z.coerce.number().int().min(100).max(8000).optional(),
  height: z.coerce.number().int().min(100).max(8000).optional(),
  isPrimary: z.boolean().optional(),
});

export const vehicleCreateSchema = z.object({
  year: z.coerce
    .number()
    .int('Year must be a whole number')
    .min(1980, 'Year must be 1980 or newer')
    .max(CURRENT_MAX_YEAR, `Year cannot exceed ${CURRENT_MAX_YEAR}`),
  make: z.string().trim().min(1, 'Make is required').max(60),
  model: z.string().trim().min(1, 'Model is required').max(80),
  trim: z.string().trim().min(1, 'Trim is required').max(80),
  stockNumber: z
    .string()
    .trim()
    .min(2, 'Stock # must be at least 2 characters')
    .max(32, 'Stock # cannot exceed 32 characters')
    .transform((val) => val.toUpperCase()),
  vin: z
    .string()
    .trim()
    .transform((val) => val.toUpperCase().replace(/\s+/g, ''))
    .refine(
      (val) => /^[A-HJ-NPR-Z0-9]{17}$/.test(val),
      'VIN must be 17 valid characters (letters A–Z excluding I, O, Q, and digits 0–9)'
    ),
  price: z.coerce
    .number()
    .int('Price must be a whole CAD dollar amount')
    .min(500, 'Price must be at least $500 CAD')
    .max(2000000, 'Price cannot exceed $2,000,000 CAD'),
  mileage: z.coerce
    .number()
    .int('Mileage must be a whole number in km')
    .min(0, 'Mileage cannot be negative')
    .max(2000000, 'Mileage seems out of range'),
  exteriorColor: z.string().trim().min(1, 'Exterior color is required').max(60),
  interiorColor: z.string().trim().min(1, 'Interior color is required').max(60),
  drivetrain: z.enum(DRIVETRAIN_OPTIONS),
  transmission: z.enum(TRANSMISSION_OPTIONS),
  fuelType: z.enum(FUEL_TYPE_OPTIONS),
  engine: z.string().trim().min(1, 'Engine specification is required').max(100),
  bodyStyle: z.enum(BODY_STYLE_OPTIONS),
  condition: z.enum(VEHICLE_CONDITIONS).default('Used'),
  status: z.enum(VEHICLE_STATUSES).default('InStock'),
  carfaxUrl: optionalCarfaxUrlSchema,
  images: z.array(vehicleImageSchema).max(30).default([]),
  description: z
    .string()
    .trim()
    .min(20, 'Description must be at least 20 characters for SEO quality')
    .max(6000, 'Description cannot exceed 6,000 characters'),
  features: z
    .array(z.string().trim().min(1).max(120))
    .max(40)
    .default([]),
});

export const vehicleUpdateSchema = vehicleCreateSchema.partial().extend({
  regenerateSlug: z.boolean().optional(),
});

export const vehicleStatusPatchSchema = z.object({
  status: z.enum(VEHICLE_STATUSES),
});

export const inquiryCreateSchema = z.object({
  vehicleId: z.string().trim().max(120).optional(),
  vehicleSlug: z.string().trim().max(200).optional(),
  vehicleTitle: z.string().trim().max(200).optional(),
  stockNumber: z.string().trim().max(40).optional(),
  inquiryType: z
    .enum(['general', 'test-drive', 'carfax', 'financing', 'trade-in'])
    .default('general'),
  fullName: z.string().trim().min(2, 'Please enter your full name').max(120),
  email: z.string().trim().email('Please enter a valid email address').max(160),
  phone: z
    .string()
    .trim()
    .min(7, 'Please enter a valid phone number')
    .max(32),
  message: z
    .string()
    .trim()
    .min(10, 'Please include a brief message (at least 10 characters)')
    .max(2000),
  // Honeypot field for spam protection (must stay empty)
  website: z.string().max(0).optional(),
});

export type ValidatedVehicleCreate = z.infer<typeof vehicleCreateSchema>;
export type ValidatedVehicleUpdate = z.infer<typeof vehicleUpdateSchema>;
export type ValidatedInquiryCreate = z.infer<typeof inquiryCreateSchema>;
