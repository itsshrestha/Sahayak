import { Router } from 'express';
import * as availabilityController from '../controllers/availabilityController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  setAvailabilitySchema,
  updateAvailabilitySchema,
  createBlockedDateSchema,
} from '../validators/availabilityValidators.js';

const router = Router({ mergeParams: true });

// Provider self-management — mounted at /providers/me/...
router.get(
  '/availability',
  authenticate,
  authorize('PROVIDER'),
  availabilityController.getMine
);
router.post(
  '/availability',
  authenticate,
  authorize('PROVIDER'),
  validate(setAvailabilitySchema),
  availabilityController.setMine
);
router.patch(
  '/availability',
  authenticate,
  authorize('PROVIDER'),
  validate(updateAvailabilitySchema),
  availabilityController.updateMine
);
router.post(
  '/blocked-dates',
  authenticate,
  authorize('PROVIDER'),
  validate(createBlockedDateSchema),
  availabilityController.addBlockedDate
);
router.delete(
  '/blocked-dates/:id',
  authenticate,
  authorize('PROVIDER'),
  availabilityController.removeBlockedDate
);

export default router;
