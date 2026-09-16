import { Router } from 'express';
import * as messageController from '../controllers/messageController.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  startConversationSchema,
  sendMessageSchema,
} from '../validators/messageValidators.js';

const router = Router();

router.use(authenticate);

// GET /api/messages/conversations - List conversations
router.get('/conversations', messageController.listConversationsHandler);

// POST /api/messages/conversations - Start or fetch conversation with provider
router.post('/conversations', validate(startConversationSchema), messageController.startConversationHandler);

// GET /api/messages/conversations/:conversationId - Get messages in conversation
router.get('/conversations/:conversationId', messageController.getMessagesHandler);

// POST /api/messages/conversations/:conversationId - Send message
router.post('/conversations/:conversationId', validate(sendMessageSchema), messageController.sendMessageHandler);

export default router;
