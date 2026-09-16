import { z } from 'zod';

const timeSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Time must be HH:MM (24h)');

const daySchema = z.enum([
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
]);

const windowSchema = z
  .object({
    dayOfWeek: daySchema,
    startTime: timeSchema,
    endTime: timeSchema,
    isActive: z.boolean().optional(),
  })
  .refine((w) => w.startTime < w.endTime, {
    message: 'startTime must be before endTime',
    path: ['endTime'],
  });

export const setAvailabilitySchema = z.object({
  windows: z.array(windowSchema).min(1, 'Add at least one weekly window'),
});

export const updateAvailabilitySchema = z
  .object({
    id: z.string().uuid(),
    dayOfWeek: daySchema.optional(),
    startTime: timeSchema.optional(),
    endTime: timeSchema.optional(),
    isActive: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).some((k) => k !== 'id'), {
    message: 'Provide at least one field to update',
  });

export const createBlockedDateSchema = z
  .object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
    startTime: timeSchema.optional().nullable(),
    endTime: timeSchema.optional().nullable(),
    reason: z.string().trim().max(200).optional().nullable(),
  })
  .refine(
    (data) => {
      if (!data.startTime && !data.endTime) return true;
      if (data.startTime && data.endTime) return data.startTime < data.endTime;
      return false;
    },
    { message: 'Provide both startTime and endTime, or leave both empty for a full-day block' }
  );
