import { z } from 'zod';

export const createBookingSchema = z.object({
  providerId: z.string().uuid('Invalid Provider ID format.'),
  serviceId: z.string().uuid('Invalid Service ID format.'),
  bookingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Booking date must be YYYY-MM-DD format.'),
  startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Start time must be HH:mm format.'),
  endTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'End time must be HH:mm format.'),
  customerNote: z.string().trim().max(500, 'Note must be under 500 characters.').optional().nullable(),
  location: z.string().trim().max(200, 'Location must be under 200 characters.').optional().nullable(),
});

export const updateBookingStatusSchema = z.object({
  status: z.enum(['PENDING', 'ACCEPTED', 'REJECTED', 'CANCELLED', 'IN_PROGRESS', 'COMPLETED']),
  cancelReason: z.string().trim().max(300, 'Cancellation reason must be under 300 characters.').optional().nullable(),
});
