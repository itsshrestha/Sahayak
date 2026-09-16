import { prisma } from '../config/db.js';
import { AppError } from '../utils/AppError.js';

/**
 * Helper to create an in-app notification for a user.
 */
export async function createNotification({ userId, type, title, message, relatedEntityId }) {
  try {
    const notification = await prisma.notification.create({
      data: {
        userId,
        type: type || 'NEW_BOOKING',
        title,
        message,
        relatedEntityId: relatedEntityId || null,
        isRead: false,
      },
    });
    return notification;
  } catch (err) {
    console.error('Failed to create notification:', err);
    return null;
  }
}

/**
 * Get paginated list of notifications for a user.
 */
export async function getUserNotifications({ userId, page = 1, limit = 20 }) {
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [total, unreadCount, notifications] = await Promise.all([
    prisma.notification.count({ where: { userId } }),
    prisma.notification.count({ where: { userId, isRead: false } }),
    prisma.notification.findMany({
      where: { userId },
      skip,
      take: limitNum,
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  return {
    unreadCount,
    data: notifications,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum) || 1,
    },
  };
}

/**
 * Mark a single notification or all notifications as read.
 */
export async function markNotificationAsRead({ notificationId, userId }) {
  if (notificationId === 'ALL') {
    await prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
    return { success: true, message: 'All notifications marked as read.' };
  }

  const notification = await prisma.notification.findUnique({
    where: { id: notificationId },
  });

  if (!notification || notification.userId !== userId) {
    throw new AppError('Notification not found.', { status: 404, error: 'NOT_FOUND' });
  }

  const updated = await prisma.notification.update({
    where: { id: notificationId },
    data: { isRead: true },
  });

  return updated;
}
