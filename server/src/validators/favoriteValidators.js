import { z } from 'zod';

export const toggleFavoriteSchema = z.object({
  providerId: z.string().uuid('Invalid Provider ID format.'),
});
