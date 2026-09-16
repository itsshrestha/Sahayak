import { Router } from 'express';
import * as reviewController from '../controllers/reviewController.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createReviewSchema } from '../validators/reviewValidators.js';

const router = Router();

// Public: View reviews for a provider
router.get('/provider/:providerId', reviewController.getProviderReviewsHandler);

// Authenticated:
router.use(authenticate);

// POST /api/reviews - Submit review for completed booking
router.post('/', validate(createReviewSchema), reviewController.createReviewHandler);

// GET /api/reviews/me - Get current user's submitted reviews
router.get('/me', reviewController.getCustomerReviewsHandler);

export default router;
