import { Router } from 'express';
import * as serviceController from '../controllers/serviceController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createServiceSchema,
  updateServiceSchema,
} from '../validators/marketplaceValidators.js';

const router = Router();

router.get('/', serviceController.list);
router.get('/:id', serviceController.getById);
router.post(
  '/',
  authenticate,
  authorize('PROVIDER'),
  validate(createServiceSchema),
  serviceController.create
);
router.patch(
  '/:id',
  authenticate,
  authorize('PROVIDER'),
  validate(updateServiceSchema),
  serviceController.update
);
router.delete(
  '/:id',
  authenticate,
  authorize('PROVIDER'),
  serviceController.remove
);

export default router;
