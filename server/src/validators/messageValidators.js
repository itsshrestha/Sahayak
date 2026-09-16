import { z } from 'zod';

export const startConversationSchema = z.object({
  providerId: z.string().uuid('Invalid Provider ID format.'),
});

export const sendMessageSchema = z.object({
  body: z.string().trim().min(1, 'Message body cannot be empty.').max(2000, 'Message cannot exceed 2000 characters.'),
});
