import { Router } from 'express';
import * as userController from '../controllers/userController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { updateProfileSchema } from '../validators/authValidators.js';

const router = Router();

// Self endpoints
router.get('/me', authenticate, userController.getMe);
router.patch('/me', authenticate, validate(updateProfileSchema), userController.updateMe);

// Admin endpoints
router.get('/', authenticate, authorize('ADMIN'), userController.listUsersHandler);
router.patch('/:id/status', authenticate, authorize('ADMIN'), userController.updateUserStatusHandler);

export default router;
