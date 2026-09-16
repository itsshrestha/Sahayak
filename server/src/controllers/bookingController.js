import * as bookingService from '../services/bookingService.js';
import { success } from '../utils/apiResponse.js';

export async function createBookingHandler(req, res, next) {
  try {
    const { providerId, serviceId, bookingDate, startTime, endTime, customerNote, location } = req.body;
    const customerId = req.user.id;

    const booking = await bookingService.createBooking({
      customerId,
      providerId,
      serviceId,
      bookingDate,
      startTime,
      endTime,
      customerNote,
      location,
    });

    return success(res, {
      message: 'Booking request created successfully.',
      data: booking,
    }, 201);
  } catch (err) {
    next(err);
  }
}

export async function getBookingsHandler(req, res, next) {
  try {
    const userId = req.user.id;
    const role = req.user.role;
    const { status, page, limit } = req.query;

    const result = await bookingService.getBookingsForUser({
      userId,
      role,
      status,
      page,
      limit,
    });

    return success(res, {
      message: 'Bookings retrieved successfully.',
      data: result.data,
      pagination: result.pagination,
    });
  } catch (err) {
    next(err);
  }
}

export async function getBookingByIdHandler(req, res, next) {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const role = req.user.role;

    const booking = await bookingService.getBookingById({
      bookingId: id,
      userId,
      role,
    });

    return success(res, {
      message: 'Booking details retrieved successfully.',
      data: booking,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateBookingStatusHandler(req, res, next) {
  try {
    const { id } = req.params;
    const { status, cancelReason } = req.body;
    const userId = req.user.id;
    const role = req.user.role;

    const updatedBooking = await bookingService.updateBookingStatus({
      bookingId: id,
      userId,
      role,
      newStatus: status,
      cancelReason,
    });

    return success(res, {
      message: `Booking status updated to ${status}.`,
      data: updatedBooking,
    });
  } catch (err) {
    next(err);
  }
}

export async function cancelBookingHandler(req, res, next) {
  try {
    const { id } = req.params;
    const { cancelReason } = req.body;
    const userId = req.user.id;
    const role = req.user.role;

    const updatedBooking = await bookingService.updateBookingStatus({
      bookingId: id,
      userId,
      role,
      newStatus: 'CANCELLED',
      cancelReason,
    });

    return success(res, {
      message: 'Booking has been cancelled.',
      data: updatedBooking,
    });
  } catch (err) {
    next(err);
  }
}
