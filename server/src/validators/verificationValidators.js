import { z } from 'zod';

export const submitVerificationSchema = z.object({
  documentUrl: z.string().trim().max(1000, 'Document URL must be under 1000 characters.').optional().nullable(),
  notes: z.string().trim().max(1000, 'Notes must be under 1000 characters.').optional().nullable(),
});

export const reviewVerificationSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
  reviewNotes: z.string().trim().max(1000, 'Review notes must be under 1000 characters.').optional().nullable(),
});
