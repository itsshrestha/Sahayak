import { z } from 'zod';

export const createCategorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().max(500).optional().nullable(),
  icon: z.string().trim().max(80).optional().nullable(),
  isActive: z.boolean().optional(),
});

export const updateCategorySchema = createCategorySchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'Provide at least one field to update' }
);

export const providerProfileSchema = z.object({
  businessName: z.string().trim().min(2).max(120),
  description: z.string().trim().max(2000).optional().nullable(),
  profileImage: z.string().url().max(500).optional().nullable(),
  phone: z.string().trim().min(7).max(30),
  email: z.string().email().max(255),
  province: z.string().trim().min(2).max(80),
  city: z.string().trim().min(2).max(80),
  area: z.string().trim().max(80).optional().nullable(),
  yearsOfExperience: z.coerce.number().int().min(0).max(60).optional(),
});

export const updateProviderProfileSchema = providerProfileSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'Provide at least one field to update' }
);

export const createServiceSchema = z.object({
  categoryId: z.string().uuid(),
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(2000).optional().nullable(),
  price: z.coerce.number().positive().max(1_000_000),
  pricingType: z.enum(['FIXED', 'HOURLY', 'STARTING_FROM', 'NEGOTIABLE']).default('STARTING_FROM'),
  duration: z.coerce.number().int().positive().max(24 * 60).optional().nullable(),
  isActive: z.boolean().optional(),
});

export const updateServiceSchema = createServiceSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'Provide at least one field to update' }
);
