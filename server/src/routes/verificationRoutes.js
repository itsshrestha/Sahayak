import { Router } from 'express';
import * as verificationController from '../controllers/verificationController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  submitVerificationSchema,
  reviewVerificationSchema,
} from '../validators/verificationValidators.js';

const router = Router();

router.use(authenticate);

// Provider routes:
router.post(
  '/',
  authorize('PROVIDER'),
  validate(submitVerificationSchema),
  verificationController.submitVerificationHandler
);

router.get('/status', authorize('PROVIDER'), verificationController.getVerificationStatusHandler);

// Admin routes:
router.get('/', authorize('ADMIN'), verificationController.listVerificationRequestsHandler);

router.patch(
  '/:id/review',
  authorize('ADMIN'),
  validate(reviewVerificationSchema),
  verificationController.reviewVerificationRequestHandler
);

export default router;
