import * as messageService from '../services/messageService.js';
import { success } from '../utils/apiResponse.js';

export async function listConversationsHandler(req, res, next) {
  try {
    const userId = req.user.id;
    const role = req.user.role;

    const conversations = await messageService.listConversations({
      userId,
      role,
    });

    return success(res, {
      message: 'Conversations retrieved successfully.',
      data: conversations,
    });
  } catch (err) {
    next(err);
  }
}

export async function startConversationHandler(req, res, next) {
  try {
    const customerId = req.user.id;
    const { providerId } = req.body;

    const conversation = await messageService.getOrCreateConversation({
      customerId,
      providerId,
    });

    return success(res, {
      message: 'Conversation initialized.',
      data: conversation,
    });
  } catch (err) {
    next(err);
  }
}

export async function getMessagesHandler(req, res, next) {
  try {
    const userId = req.user.id;
    const { conversationId } = req.params;

    const result = await messageService.getMessages({
      conversationId,
      userId,
    });

    return success(res, {
      message: 'Messages retrieved successfully.',
      data: result.messages,
      conversation: result.conversation,
    });
  } catch (err) {
    next(err);
  }
}

export async function sendMessageHandler(req, res, next) {
  try {
    const senderId = req.user.id;
    const { conversationId } = req.params;
    const { body } = req.body;

    const message = await messageService.sendMessage({
      conversationId,
      senderId,
      body,
    });

    return success(res, {
      message: 'Message sent successfully.',
      data: message,
    }, 201);
  } catch (err) {
    next(err);
  }
}
