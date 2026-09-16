import { Router } from 'express';
import * as categoryController from '../controllers/categoryController.js';
import { authenticate, authorize, optionalAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createCategorySchema,
  updateCategorySchema,
} from '../validators/marketplaceValidators.js';

const router = Router();

router.get('/', optionalAuth, categoryController.list);
router.get('/:id', categoryController.getById);
router.post(
  '/',
  authenticate,
  authorize('ADMIN'),
  validate(createCategorySchema),
  categoryController.create
);
router.patch(
  '/:id',
  authenticate,
  authorize('ADMIN'),
  validate(updateCategorySchema),
  categoryController.update
);
router.delete('/:id', authenticate, authorize('ADMIN'), categoryController.remove);

export default router;
