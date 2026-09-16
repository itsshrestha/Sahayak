import { prisma } from '../config/db.js';
import { AppError } from '../utils/AppError.js';
import { assertSlotAvailable } from './availabilityService.js';
import { createNotification } from './notificationService.js';

/**
 * Create a new service booking request.
 */
export async function createBooking({
  customerId,
  providerId,
  serviceId,
  bookingDate,
  startTime,
  endTime,
  customerNote,
  location,
}) {
  // 1. Verify provider exists and is active
  const provider = await prisma.providerProfile.findUnique({
    where: { id: providerId },
    include: { user: { select: { id: true, fullName: true, email: true, phone: true } } },
  });

  if (!provider) {
    throw new AppError('Provider profile not found.', { status: 404, error: 'NOT_FOUND' });
  }

  if (provider.userId === customerId) {
    throw new AppError('You cannot book your own services.', { status: 400, error: 'INVALID_BOOKING' });
  }

  // 2. Verify service exists and belongs to provider
  const service = await prisma.service.findFirst({
    where: { id: serviceId, providerId, isActive: true },
    include: { category: true },
  });

  if (!service) {
    throw new AppError('Selected service is not offered by this provider.', {
      status: 404,
      error: 'NOT_FOUND',
    });
  }

  // 3. Double-booking / schedule conflict protection
  await assertSlotAvailable({
    providerId,
    date: bookingDate,
    startTime,
    endTime,
  });

  // 4. Create booking
  const parsedDate = new Date(bookingDate);

  const booking = await prisma.booking.create({
    data: {
      customerId,
      providerId,
      serviceId,
      bookingDate: parsedDate,
      startTime,
      endTime,
      customerNote: customerNote || null,
      location: location || provider.city || null,
      price: service.price,
      status: 'PENDING',
      paymentStatus: 'UNPAID',
    },
    include: {
      service: {
        include: { category: true },
      },
      customer: {
        select: { id: true, fullName: true, email: true, phone: true, avatarUrl: true },
      },
      provider: {
        select: {
          id: true,
          businessName: true,
          phone: true,
          city: true,
          user: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
        },
      },
    },
  });

  // Trigger notification for provider
  await createNotification({
    userId: provider.userId,
    type: 'NEW_BOOKING',
    title: 'New Booking Request',
    message: `${booking.customer.fullName} requested a booking for ${service.name} on ${bookingDate} (${startTime}).`,
    relatedEntityId: booking.id,
  });

  return booking;
}

/**
 * Get paginated list of bookings for customer, provider, or admin.
 */
export async function getBookingsForUser({ userId, role, status, page = 1, limit = 10 }) {
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
  const skip = (pageNum - 1) * limitNum;

  let where = {};

  if (role === 'CUSTOMER') {
    where.customerId = userId;
  } else if (role === 'PROVIDER') {
    const providerProfile = await prisma.providerProfile.findUnique({
      where: { userId },
    });
    if (!providerProfile) {
      throw new AppError('Provider profile not found.', { status: 404, error: 'NOT_FOUND' });
    }
    where.providerId = providerProfile.id;
  } else if (role !== 'ADMIN') {
    throw new AppError('Unauthorized role access.', { status: 403, error: 'FORBIDDEN' });
  }

  if (status) {
    where.status = status;
  }

  const [total, bookings] = await Promise.all([
    prisma.booking.count({ where }),
    prisma.booking.findMany({
      where,
      skip,
      take: limitNum,
      orderBy: { createdAt: 'desc' },
      include: {
        service: {
          include: { category: true },
        },
        customer: {
          select: { id: true, fullName: true, email: true, phone: true, avatarUrl: true },
        },
        provider: {
          select: {
            id: true,
            businessName: true,
            phone: true,
            city: true,
            user: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
          },
        },
        review: true,
      },
    }),
  ]);

  return {
    data: bookings,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum) || 1,
    },
  };
}

/**
 * Get single booking by ID with ownership permission check.
 */
export async function getBookingById({ bookingId, userId, role }) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      service: {
        include: { category: true },
      },
      customer: {
        select: { id: true, fullName: true, email: true, phone: true, avatarUrl: true },
      },
      provider: {
        select: {
          id: true,
          userId: true,
          businessName: true,
          phone: true,
          city: true,
          user: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
        },
      },
      payment: true,
      review: true,
    },
  });

  if (!booking) {
    throw new AppError('Booking not found.', { status: 404, error: 'NOT_FOUND' });
  }

  // Authorization check
  const isCustomer = booking.customerId === userId;
  const isProvider = booking.provider.userId === userId;
  const isAdmin = role === 'ADMIN';

  if (!isCustomer && !isProvider && !isAdmin) {
    throw new AppError('You do not have permission to view this booking.', {
      status: 403,
      error: 'FORBIDDEN',
    });
  }

  return booking;
}

/**
 * Update status of a booking (ACCEPT, REJECT, START, COMPLETE, CANCEL).
 */
export async function updateBookingStatus({ bookingId, userId, role, newStatus, cancelReason }) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      provider: { select: { userId: true } },
    },
  });

  if (!booking) {
    throw new AppError('Booking not found.', { status: 404, error: 'NOT_FOUND' });
  }

  const isCustomer = booking.customerId === userId;
  const isProvider = booking.provider.userId === userId;
  const isAdmin = role === 'ADMIN';

  const validStatuses = ['PENDING', 'ACCEPTED', 'REJECTED', 'CANCELLED', 'IN_PROGRESS', 'COMPLETED'];
  if (!validStatuses.includes(newStatus)) {
    throw new AppError('Invalid booking status.', { status: 400, error: 'INVALID_INPUT' });
  }

  const current = booking.status;

  // Allowed transitions logic:
  if (newStatus === 'ACCEPTED') {
    if (!isProvider && !isAdmin) {
      throw new AppError('Only the service provider can accept a booking.', { status: 403, error: 'FORBIDDEN' });
    }
    if (current !== 'PENDING') {
      throw new AppError(`Cannot accept a booking that is ${current}.`, { status: 400, error: 'INVALID_TRANSITION' });
    }
  } else if (newStatus === 'REJECTED') {
    if (!isProvider && !isAdmin) {
      throw new AppError('Only the service provider can reject a booking.', { status: 403, error: 'FORBIDDEN' });
    }
    if (current !== 'PENDING') {
      throw new AppError(`Cannot reject a booking that is ${current}.`, { status: 400, error: 'INVALID_TRANSITION' });
    }
  } else if (newStatus === 'IN_PROGRESS') {
    if (!isProvider && !isAdmin) {
      throw new AppError('Only the service provider can start work.', { status: 403, error: 'FORBIDDEN' });
    }
    if (current !== 'ACCEPTED') {
      throw new AppError(`Cannot start work on a booking that is ${current}. Must be ACCEPTED first.`, { status: 400, error: 'INVALID_TRANSITION' });
    }
  } else if (newStatus === 'COMPLETED') {
    if (!isProvider && !isAdmin) {
      throw new AppError('Only the service provider can complete work.', { status: 403, error: 'FORBIDDEN' });
    }
    if (current !== 'IN_PROGRESS' && current !== 'ACCEPTED') {
      throw new AppError(`Cannot complete a booking that is ${current}.`, { status: 400, error: 'INVALID_TRANSITION' });
    }
  } else if (newStatus === 'CANCELLED') {
    if (!isCustomer && !isProvider && !isAdmin) {
      throw new AppError('You do not have permission to cancel this booking.', { status: 403, error: 'FORBIDDEN' });
    }
    if (['COMPLETED', 'CANCELLED', 'REJECTED'].includes(current)) {
      throw new AppError(`Cannot cancel a booking that is already ${current}.`, { status: 400, error: 'INVALID_TRANSITION' });
    }
  }

  const updatedBooking = await prisma.booking.update({
    where: { id: bookingId },
    data: {
      status: newStatus,
      ...(cancelReason !== undefined ? { cancelReason } : {}),
    },
    include: {
      service: { include: { category: true } },
      customer: { select: { id: true, fullName: true, email: true, phone: true } },
      provider: {
        select: {
          id: true,
          businessName: true,
          user: { select: { id: true, fullName: true, email: true } },
        },
      },
    },
  });

  // Notify target user (customer if provider changed it, or provider if customer cancelled)
  const notifyTargetId = isProvider ? updatedBooking.customerId : updatedBooking.provider.user.id;
  const statusLabels = {
    ACCEPTED: 'Booking Request Accepted',
    REJECTED: 'Booking Request Declined',
    IN_PROGRESS: 'Service Started',
    COMPLETED: 'Service Completed',
    CANCELLED: 'Booking Cancelled',
  };

  await createNotification({
    userId: notifyTargetId,
    type: `BOOKING_${newStatus}`,
    title: statusLabels[newStatus] || `Booking Status Updated`,
    message: `Your booking for "${updatedBooking.service.name}" was updated to ${newStatus.replace('_', ' ')}.`,
    relatedEntityId: bookingId,
  });

  return updatedBooking;
}
