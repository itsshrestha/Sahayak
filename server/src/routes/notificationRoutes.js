import { Router } from 'express';
import * as notificationController from '../controllers/notificationController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

// GET /api/notifications
router.get('/', notificationController.getNotificationsHandler);

// PATCH /api/notifications/:id/read
router.patch('/:id/read', notificationController.markNotificationAsReadHandler);

export default router;
