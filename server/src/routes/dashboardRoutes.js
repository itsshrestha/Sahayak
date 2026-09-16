import { Router } from 'express';
import * as dashboardController from '../controllers/dashboardController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

// GET /api/dashboard/customer
router.get('/customer', dashboardController.getCustomerStatsHandler);

// GET /api/dashboard/provider
router.get('/provider', authorize('PROVIDER'), dashboardController.getProviderStatsHandler);

// GET /api/dashboard/admin
router.get('/admin', authorize('ADMIN'), dashboardController.getAdminStatsHandler);

export default router;
