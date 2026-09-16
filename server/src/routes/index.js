import { Router } from 'express';
import { success } from '../utils/apiResponse.js';
import { prisma } from '../config/db.js';
import authRoutes from './authRoutes.js';
import userRoutes from './userRoutes.js';
import categoryRoutes from './categoryRoutes.js';
import providerRoutes from './providerRoutes.js';
import serviceRoutes from './serviceRoutes.js';
import availabilityRoutes from './availabilityRoutes.js';

import bookingRoutes from './bookingRoutes.js';
import reviewRoutes from './reviewRoutes.js';
import favoriteRoutes from './favoriteRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';
import verificationRoutes from './verificationRoutes.js';
import messageRoutes from './messageRoutes.js';
import notificationRoutes from './notificationRoutes.js';

const router = Router();

router.get('/', (_req, res) => {
  return success(res, {
    message: 'API is running',
    data: {
      name: 'StuHelper API',
      version: '0.9.0',
      status: 'ok',
    },
  });
});

router.get('/health', async (_req, res) => {
  let database = 'unknown';

  try {
    await prisma.$queryRaw`SELECT 1`;
    database = 'connected';
  } catch {
    database = 'disconnected';
  }

  return success(res, {
    message: 'Health check',
    data: {
      api: 'ok',
      database,
      timestamp: new Date().toISOString(),
    },
  });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/categories', categoryRoutes);
router.use('/providers', providerRoutes);
router.use('/services', serviceRoutes);
router.use('/bookings', bookingRoutes);
router.use('/reviews', reviewRoutes);
router.use('/favorites', favoriteRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/verifications', verificationRoutes);
router.use('/messages', messageRoutes);
router.use('/notifications', notificationRoutes);

// Provider self-management availability (PROVIDER role)
router.use('/providers/me', availabilityRoutes);

export default router;
