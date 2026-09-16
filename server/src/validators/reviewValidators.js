import { z } from 'zod';

export const createReviewSchema = z.object({
  bookingId: z.string().uuid('Invalid Booking ID format.'),
  rating: z.number().int().min(1, 'Rating must be at least 1 star.').max(5, 'Rating cannot exceed 5 stars.'),
  comment: z.string().trim().max(1000, 'Comment must be under 1000 characters.').optional().nullable(),
});
