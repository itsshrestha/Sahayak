import { Router } from 'express';
import * as favoriteController from '../controllers/favoriteController.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { toggleFavoriteSchema } from '../validators/favoriteValidators.js';

const router = Router();

router.use(authenticate);

// POST /api/favorites/toggle - Add/remove provider bookmark
router.post('/toggle', validate(toggleFavoriteSchema), favoriteController.toggleFavoriteHandler);

// GET /api/favorites/check/:providerId - Check if favorited
router.get('/check/:providerId', favoriteController.checkFavoriteStatusHandler);

// GET /api/favorites - Get user's favorited providers
router.get('/', favoriteController.getCustomerFavoritesHandler);

export default router;
