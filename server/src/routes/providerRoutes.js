import { Router } from 'express';
import * as providerController from '../controllers/providerController.js';
import * as availabilityController from '../controllers/availabilityController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  providerProfileSchema,
  updateProviderProfileSchema,
} from '../validators/marketplaceValidators.js';

const router = Router();

router.get('/', providerController.list);
router.get('/me', authenticate, authorize('PROVIDER'), providerController.getMe);
router.post(
  '/profile',
  authenticate,
  authorize('PROVIDER'),
  validate(providerProfileSchema),
  providerController.createProfile
);
router.patch(
  '/profile',
  authenticate,
  authorize('PROVIDER'),
  validate(updateProviderProfileSchema),
  providerController.updateProfile
);

// Public availability endpoints — must come before /:id
router.get('/:id/availability', availabilityController.getPublicAvailability);
router.get('/:id/slots', availabilityController.getPublicSlots);

router.get('/:id', providerController.getById);

export default router;
