import * as notificationService from '../services/notificationService.js';
import { success } from '../utils/apiResponse.js';

export async function getNotificationsHandler(req, res, next) {
  try {
    const userId = req.user.id;
    const { page, limit } = req.query;

    const result = await notificationService.getUserNotifications({
      userId,
      page,
      limit,
    });

    return success(res, {
      message: 'Notifications retrieved successfully.',
      data: result.data,
      unreadCount: result.unreadCount,
      pagination: result.pagination,
    });
  } catch (err) {
    next(err);
  }
}

export async function markNotificationAsReadHandler(req, res, next) {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const result = await notificationService.markNotificationAsRead({
      notificationId: id,
      userId,
    });

    return success(res, {
      message: 'Notification marked as read.',
      data: result,
    });
  } catch (err) {
    next(err);
  }
}
