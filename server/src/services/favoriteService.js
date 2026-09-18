import { prisma } from '../config/db.js';
import { AppError } from '../utils/AppError.js';

/**
 * Toggle favorite status of a provider profile for a customer.
 */
export async function toggleFavorite({ customerId, providerId }) {
  const provider = await prisma.providerProfile.findUnique({
    where: { id: providerId },
  });

  if (!provider) {
    throw new AppError('Provider profile not found.', { status: 404, error: 'NOT_FOUND' });
  }

  const existing = await prisma.favorite.findUnique({
    where: {
      customerId_providerId: { customerId, providerId },
    },
  });

  if (existing) {
    await prisma.favorite.delete({
      where: { id: existing.id },
    });
    return { isFavorite: false, message: 'Provider removed from favorites.' };
  } else {
    await prisma.favorite.create({
      data: { customerId, providerId },
    });
    return { isFavorite: true, message: 'Provider added to favorites.' };
  }
}

/**
 * Check if a provider is favorited by a specific customer.
 */
export async function checkFavoriteStatus({ customerId, providerId }) {
  const existing = await prisma.favorite.findUnique({
    where: {
      customerId_providerId: { customerId, providerId },
    },
  });

  return { isFavorite: Boolean(existing) };
}

/**
 * Get paginated list of favorited providers for a customer.
 */
export async function getFavoritesForCustomer({ customerId, page = 1, limit = 10 }) {
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
  const skip = (pageNum - 1) * limitNum;

  const [total, favorites] = await Promise.all([
    prisma.favorite.count({ where: { customerId } }),
    prisma.favorite.findMany({
      where: { customerId },
      skip,
      take: limitNum,
      orderBy: { createdAt: 'desc' },
      include: {
        provider: {
          include: {
            user: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
            services: {
              where: { isActive: true },
              include: { category: true },
            },
          },
        },
      },
    }),
  ]);

  const providerList = favorites.map((fav) => fav.provider);

  return {
    data: providerList,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum) || 1,
    },
  };
}
