import { prisma } from '../config/db.js';
import { AppError } from '../utils/AppError.js';

/**
 * Analytics stats for Customer dashboard.
 */
export async function getCustomerDashboardStats(userId) {
  const [
    totalBookings,
    pendingCount,
    activeCount,
    completedCount,
    favoriteCount,
    completedSpentAgg,
    recentBookings,
  ] = await Promise.all([
    prisma.booking.count({ where: { customerId: userId } }),
    prisma.booking.count({ where: { customerId: userId, status: 'PENDING' } }),
    prisma.booking.count({
      where: { customerId: userId, status: { in: ['ACCEPTED', 'IN_PROGRESS'] } },
    }),
    prisma.booking.count({ where: { customerId: userId, status: 'COMPLETED' } }),
    prisma.favorite.count({ where: { customerId: userId } }),
    prisma.booking.aggregate({
      where: { customerId: userId, status: 'COMPLETED' },
      _sum: { price: true },
    }),
    prisma.booking.findMany({
      where: { customerId: userId },
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        service: { select: { name: true, category: { select: { name: true } } } },
        provider: {
          select: {
            id: true,
            businessName: true,
            phone: true,
            city: true,
            user: { select: { fullName: true, avatarUrl: true } },
          },
        },
      },
    }),
  ]);

  const totalSpent = completedSpentAgg._sum.price
    ? parseFloat(completedSpentAgg._sum.price.toString())
    : 0;

  return {
    summary: {
      totalBookings,
      pendingCount,
      activeCount,
      completedCount,
      favoriteCount,
      totalSpent,
    },
    recentBookings,
  };
}

/**
 * Analytics stats for Provider dashboard.
 */
export async function getProviderDashboardStats(userId) {
  const provider = await prisma.providerProfile.findUnique({
    where: { userId },
  });

  if (!provider) {
    throw new AppError('Provider profile not found.', { status: 404, error: 'NOT_FOUND' });
  }

  const providerId = provider.id;

  const [
    totalRequests,
    pendingRequests,
    activeJobs,
    completedJobs,
    earningsAgg,
    recentBookings,
  ] = await Promise.all([
    prisma.booking.count({ where: { providerId } }),
    prisma.booking.count({ where: { providerId, status: 'PENDING' } }),
    prisma.booking.count({
      where: { providerId, status: { in: ['ACCEPTED', 'IN_PROGRESS'] } },
    }),
    prisma.booking.count({ where: { providerId, status: 'COMPLETED' } }),
    prisma.booking.aggregate({
      where: { providerId, status: 'COMPLETED' },
      _sum: { price: true },
    }),
    prisma.booking.findMany({
      where: { providerId },
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        service: { select: { name: true } },
        customer: { select: { id: true, fullName: true, email: true, phone: true, avatarUrl: true } },
      },
    }),
  ]);

  const totalEarnings = earningsAgg._sum.price
    ? parseFloat(earningsAgg._sum.price.toString())
    : 0;

  return {
    profile: {
      id: provider.id,
      businessName: provider.businessName,
      isVerified: provider.verificationStatus === 'APPROVED',
      verificationStatus: provider.verificationStatus,
      rejectionReason: provider.rejectionReason,
      rating: provider.averageRating,
      totalReviews: provider.reviewCount,
      city: provider.city,
    },
    summary: {
      totalRequests,
      pendingRequests,
      activeJobs,
      completedJobs,
      totalEarnings,
    },
    recentBookings,
  };
}

/**
 * Platform-wide analytics stats for Admin dashboard.
 */
export async function getAdminDashboardStats() {
  const [
    totalUsers,
    totalCustomers,
    totalProviders,
    pendingVerifications,
    totalBookings,
    completedBookings,
    volumeAgg,
    recentBookings,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: 'CUSTOMER' } }),
    prisma.providerProfile.count(),
    prisma.providerProfile.count({ where: { verificationStatus: 'PENDING' } }),
    prisma.booking.count(),
    prisma.booking.count({ where: { status: 'COMPLETED' } }),
    prisma.booking.aggregate({
      where: { status: 'COMPLETED' },
      _sum: { price: true },
    }),
    prisma.booking.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        service: { select: { name: true } },
        customer: { select: { fullName: true } },
        provider: { select: { businessName: true } },
      },
    }),
  ]);

  const totalVolume = volumeAgg._sum.price
    ? parseFloat(volumeAgg._sum.price.toString())
    : 0;

  return {
    summary: {
      totalUsers,
      totalCustomers,
      totalProviders,
      pendingVerifications,
      totalBookings,
      completedBookings,
      totalVolume,
    },
    recentBookings,
  };
}
