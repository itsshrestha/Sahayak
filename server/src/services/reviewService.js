import { prisma } from '../config/db.js';
import { AppError } from '../utils/AppError.js';

/**
 * Submit a review for a completed service booking.
 * Automatically updates provider's aggregate rating and totalReviews.
 */
export async function createReview({ customerId, bookingId, rating, comment }) {
  // 1. Fetch booking
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { review: true },
  });

  if (!booking) {
    throw new AppError('Booking not found.', { status: 404, error: 'NOT_FOUND' });
  }

  // 2. Ownership check
  if (booking.customerId !== customerId) {
    throw new AppError('You can only review your own bookings.', { status: 403, error: 'FORBIDDEN' });
  }

  // 3. Status check: must be COMPLETED
  if (booking.status !== 'COMPLETED') {
    throw new AppError('Reviews can only be submitted for completed bookings.', {
      status: 400,
      error: 'INVALID_STATUS',
    });
  }

  // 4. Duplicate check
  if (booking.review) {
    throw new AppError('A review has already been submitted for this booking.', {
      status: 400,
      error: 'DUPLICATE_REVIEW',
    });
  }

  // 5. Transaction: Create review & update provider aggregate stats
  const result = await prisma.$transaction(async (tx) => {
    const review = await tx.review.create({
      data: {
        bookingId,
        customerId,
        providerId: booking.providerId,
        rating,
        comment: comment || null,
      },
      include: {
        customer: { select: { id: true, fullName: true, avatarUrl: true } },
      },
    });

    // Compute new aggregate rating & review count for provider
    const stats = await tx.review.aggregate({
      where: { providerId: booking.providerId },
      _avg: { rating: true },
      _count: { rating: true },
    });

    const avgRating = stats._avg.rating ? parseFloat(stats._avg.rating.toFixed(2)) : 0;
    const totalReviews = stats._count.rating || 0;

    await tx.providerProfile.update({
      where: { id: booking.providerId },
      data: {
        averageRating: avgRating,
        reviewCount: totalReviews,
      },
    });

    return review;
  });

  return result;
}

/**
 * Get paginated list of reviews for a specific provider.
 */
export async function getReviewsForProvider({ providerId, page = 1, limit = 10 }) {
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
  const skip = (pageNum - 1) * limitNum;

  const [total, reviews] = await Promise.all([
    prisma.review.count({ where: { providerId } }),
    prisma.review.findMany({
      where: { providerId },
      skip,
      take: limitNum,
      orderBy: { createdAt: 'desc' },
      include: {
        customer: { select: { id: true, fullName: true, avatarUrl: true } },
        booking: {
          select: {
            id: true,
            bookingDate: true,
            service: { select: { name: true } },
          },
        },
      },
    }),
  ]);

  return {
    data: reviews,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum) || 1,
    },
  };
}

/**
 * Get paginated list of reviews submitted by a customer.
 */
export async function getReviewsForCustomer({ customerId, page = 1, limit = 10 }) {
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
  const skip = (pageNum - 1) * limitNum;

  const [total, reviews] = await Promise.all([
    prisma.review.count({ where: { customerId } }),
    prisma.review.findMany({
      where: { customerId },
      skip,
      take: limitNum,
      orderBy: { createdAt: 'desc' },
      include: {
        provider: {
          select: {
            id: true,
            businessName: true,
            user: { select: { fullName: true, avatarUrl: true } },
          },
        },
        booking: {
          select: {
            id: true,
            bookingDate: true,
            service: { select: { name: true } },
          },
        },
      },
    }),
  ]);

  return {
    data: reviews,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum) || 1,
    },
  };
}
