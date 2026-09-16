import { prisma } from '../config/db.js';
import { AppError } from '../utils/AppError.js';
import { createNotification } from './notificationService.js';

/**
 * List all active conversations for current user (Customer or Provider).
 */
export async function listConversations({ userId, role }) {
  let where = {};

  if (role === 'CUSTOMER') {
    where.customerId = userId;
  } else if (role === 'PROVIDER') {
    const provider = await prisma.providerProfile.findUnique({
      where: { userId },
    });
    if (!provider) {
      throw new AppError('Provider profile not found.', { status: 404, error: 'NOT_FOUND' });
    }
    where.providerId = provider.id;
  } else {
    // Admin or guest
    where = {
      OR: [{ customerId: userId }, { provider: { userId } }],
    };
  }

  const conversations = await prisma.conversation.findMany({
    where,
    orderBy: { updatedAt: 'desc' },
    include: {
      customer: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
      provider: {
        select: {
          id: true,
          userId: true,
          businessName: true,
          user: { select: { id: true, fullName: true, avatarUrl: true } },
        },
      },
      messages: {
        take: 1,
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  return conversations;
}

/**
 * Get or initialize a conversation between a Customer and a Provider.
 */
export async function getOrCreateConversation({ customerId, providerId }) {
  const provider = await prisma.providerProfile.findUnique({
    where: { id: providerId },
  });

  if (!provider) {
    throw new AppError('Provider profile not found.', { status: 404, error: 'NOT_FOUND' });
  }

  let conversation = await prisma.conversation.findUnique({
    where: {
      customerId_providerId: { customerId, providerId },
    },
    include: {
      customer: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
      provider: {
        select: {
          id: true,
          userId: true,
          businessName: true,
          user: { select: { id: true, fullName: true, avatarUrl: true } },
        },
      },
    },
  });

  if (!conversation) {
    conversation = await prisma.conversation.create({
      data: { customerId, providerId },
      include: {
        customer: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
        provider: {
          select: {
            id: true,
            userId: true,
            businessName: true,
            user: { select: { id: true, fullName: true, avatarUrl: true } },
          },
        },
      },
    });
  }

  return conversation;
}

/**
 * Get messages inside a conversation and mark incoming messages as read.
 */
export async function getMessages({ conversationId, userId }) {
  const conversation = await prisma.conversation.findUnique({
    where: { id: conversationId },
    include: {
      provider: { select: { userId: true } },
    },
  });

  if (!conversation) {
    throw new AppError('Conversation not found.', { status: 404, error: 'NOT_FOUND' });
  }

  const isCustomer = conversation.customerId === userId;
  const isProvider = conversation.provider.userId === userId;

  if (!isCustomer && !isProvider) {
    throw new AppError('You do not have access to this conversation.', { status: 403, error: 'FORBIDDEN' });
  }

  // Mark unread messages received by current user as read
  await prisma.message.updateMany({
    where: {
      conversationId,
      senderId: { not: userId },
      isRead: false,
    },
    data: { isRead: true },
  });

  const messages = await prisma.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: 'asc' },
    include: {
      sender: { select: { id: true, fullName: true, avatarUrl: true } },
    },
  });

  return { conversation, messages };
}

/**
 * Send a chat message in a conversation.
 */
export async function sendMessage({ conversationId, senderId, body }) {
  const conversation = await prisma.conversation.findUnique({
    where: { id: conversationId },
    include: {
      customer: { select: { id: true, fullName: true } },
      provider: { select: { id: true, userId: true, businessName: true } },
    },
  });

  if (!conversation) {
    throw new AppError('Conversation not found.', { status: 404, error: 'NOT_FOUND' });
  }

  const isCustomer = conversation.customerId === senderId;
  const isProvider = conversation.provider.userId === senderId;

  if (!isCustomer && !isProvider) {
    throw new AppError('You do not have permission to post in this chat.', { status: 403, error: 'FORBIDDEN' });
  }

  const message = await prisma.message.create({
    data: {
      conversationId,
      senderId,
      body: body.trim(),
    },
    include: {
      sender: { select: { id: true, fullName: true, avatarUrl: true } },
    },
  });

  // Update conversation timestamp
  await prisma.conversation.update({
    where: { id: conversationId },
    data: { updatedAt: new Date() },
  });

  // Notify recipient
  const recipientId = isCustomer ? conversation.provider.userId : conversation.customerId;
  const senderName = isCustomer ? conversation.customer.fullName : conversation.provider.businessName;

  await createNotification({
    userId: recipientId,
    type: 'NEW_MESSAGE',
    title: `New message from ${senderName}`,
    message: body.length > 80 ? `${body.slice(0, 80)}...` : body,
    relatedEntityId: conversationId,
  });

  return message;
}
