import { Router } from 'express';
import * as bookingController from '../controllers/bookingController.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createBookingSchema,
  updateBookingStatusSchema,
} from '../validators/bookingValidators.js';

const router = Router();

// All booking routes require authentication
router.use(authenticate);

// POST /api/bookings - Create booking request
router.post('/', validate(createBookingSchema), bookingController.createBookingHandler);

// GET /api/bookings - List user's bookings (Customer, Provider, or Admin)
router.get('/', bookingController.getBookingsHandler);

// GET /api/bookings/:id - View booking details
router.get('/:id', bookingController.getBookingByIdHandler);

// PATCH /api/bookings/:id/status - Update booking status
router.patch('/:id/status', validate(updateBookingStatusSchema), bookingController.updateBookingStatusHandler);

// POST /api/bookings/:id/cancel - Cancel booking
router.post('/:id/cancel', bookingController.cancelBookingHandler);

export default router;
