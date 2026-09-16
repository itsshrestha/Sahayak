import { prisma } from '../config/db.js';
import { AppError } from '../utils/AppError.js';
import { parsePagination, toBool, toNumberOrNull } from '../utils/helpers.js';
import { sortByMatchScore } from './matchingService.js';

const providerCardSelect = {
  id: true,
  businessName: true,
  description: true,
  profileImage: true,
  phone: true,
  email: true,
  province: true,
  city: true,
  area: true,
  yearsOfExperience: true,
  verificationStatus: true,
  averageRating: true,
  reviewCount: true,
  completedJobs: true,
  createdAt: true,
  services: {
    where: { isActive: true },
    select: {
      id: true,
      name: true,
      price: true,
      pricingType: true,
      duration: true,
      categoryId: true,
      isActive: true,
      category: { select: { id: true, name: true, slug: true } },
    },
    orderBy: { price: 'asc' },
  },
  availability: {
    where: { isActive: true },
    select: {
      id: true,
      dayOfWeek: true,
      startTime: true,
      endTime: true,
      isActive: true,
    },
  },
};

function publicProvider(provider) {
  if (!provider) return null;
  const { email, phone, ...rest } = provider;
  // Detail views may still show phone; list cards can omit email
  return {
    ...rest,
    phone,
    contactEmail: email,
  };
}

export async function searchProviders(query = {}) {
  const { page, limit, skip } = parsePagination(query);
  const minPrice = toNumberOrNull(query.minPrice);
  const maxPrice = toNumberOrNull(query.maxPrice);
  const minRating = toNumberOrNull(query.minRating ?? query.rating);
  const verifiedOnly = toBool(query.verifiedOnly ?? query.verified);
  const availableToday = toBool(query.availableToday);

  const where = {
    ...(verifiedOnly ? { verificationStatus: 'APPROVED' } : {}),
    ...(minRating != null ? { averageRating: { gte: minRating } } : {}),
    ...(query.city
      ? { city: { equals: query.city, mode: 'insensitive' } }
      : {}),
    ...(query.province
      ? { province: { equals: query.province, mode: 'insensitive' } }
      : {}),
    ...(query.area
      ? { area: { contains: query.area, mode: 'insensitive' } }
      : {}),
  };

  const serviceFilters = [];
  if (query.categoryId) serviceFilters.push({ categoryId: query.categoryId, isActive: true });
  if (query.category) {
    serviceFilters.push({
      isActive: true,
      category: {
        OR: [
          { slug: query.category },
          { name: { equals: query.category, mode: 'insensitive' } },
        ],
      },
    });
  }
  if (query.service) {
    serviceFilters.push({
      isActive: true,
      name: { contains: query.service, mode: 'insensitive' },
    });
  }
  if (minPrice != null || maxPrice != null) {
    serviceFilters.push({
      isActive: true,
      price: {
        ...(minPrice != null ? { gte: minPrice } : {}),
        ...(maxPrice != null ? { lte: maxPrice } : {}),
      },
    });
  }

  if (serviceFilters.length) {
    where.AND = serviceFilters.map((f) => ({ services: { some: f } }));
  }

  if (query.q || query.provider) {
    const text = query.q || query.provider;
    where.OR = [
      { businessName: { contains: text, mode: 'insensitive' } },
      { description: { contains: text, mode: 'insensitive' } },
      { city: { contains: text, mode: 'insensitive' } },
      {
        services: {
          some: {
            isActive: true,
            OR: [
              { name: { contains: text, mode: 'insensitive' } },
              { description: { contains: text, mode: 'insensitive' } },
            ],
          },
        },
      },
    ];
  }

  // Fetch a wider pool then rank with matching algorithm, then paginate in memory.
  // Fine for MVP seed sizes; can move scoring into SQL later if needed.
  const pool = await prisma.providerProfile.findMany({
    where,
    select: providerCardSelect,
    take: 200,
  });

  const matchQuery = {
    q: query.q,
    service: query.service,
    category: query.category,
    categoryId: query.categoryId,
    categorySlug: query.category,
    city: query.city,
    area: query.area,
    province: query.province,
    minPrice,
    maxPrice,
    availableToday: Boolean(availableToday),
  };

  const ranked = sortByMatchScore(pool, matchQuery);
  const total = ranked.length;
  const pageItems = ranked.slice(skip, skip + limit).map((p) => {
    const startingFrom = p.services?.[0]?.price ?? null;
    return {
      id: p.id,
      businessName: p.businessName,
      description: p.description,
      profileImage: p.profileImage,
      province: p.province,
      city: p.city,
      area: p.area,
      yearsOfExperience: p.yearsOfExperience,
      verificationStatus: p.verificationStatus,
      isVerified: p.verificationStatus === 'APPROVED',
      averageRating: p.averageRating,
      reviewCount: p.reviewCount,
      completedJobs: p.completedJobs,
      startingFrom,
      primaryCategory: p.services?.[0]?.category || null,
      categories: [
        ...new Map(
          (p.services || [])
            .filter((s) => s.category)
            .map((s) => [s.category.id, s.category])
        ).values(),
      ],
      matchScore: p.matchScore,
      matchBreakdown: p.matchBreakdown,
    };
  });

  return {
    items: pageItems,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getProviderById(id) {
  const provider = await prisma.providerProfile.findUnique({
    where: { id },
    select: {
      ...providerCardSelect,
      portfolioImages: {
        orderBy: { sortOrder: 'asc' },
        select: { id: true, imageUrl: true, caption: true },
      },
      reviews: {
        orderBy: { createdAt: 'desc' },
        take: 10,
        select: {
          id: true,
          rating: true,
          comment: true,
          createdAt: true,
          customer: { select: { fullName: true } },
        },
      },
    },
  });

  if (!provider) {
    throw new AppError('Provider not found.', { status: 404, error: 'NOT_FOUND' });
  }

  return {
    ...publicProvider(provider),
    isVerified: provider.verificationStatus === 'APPROVED',
    startingFrom: provider.services?.[0]?.price ?? null,
  };
}

export async function getMyProviderProfile(userId) {
  const provider = await prisma.providerProfile.findUnique({
    where: { userId },
    select: {
      ...providerCardSelect,
      userId: true,
      rejectionReason: true,
      updatedAt: true,
    },
  });

  if (!provider) {
    throw new AppError('Provider profile not found. Create one first.', {
      status: 404,
      error: 'PROFILE_NOT_FOUND',
    });
  }

  return provider;
}

export async function createProviderProfile(userId, input) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || user.role !== 'PROVIDER') {
    throw new AppError('Only provider accounts can create a provider profile.', {
      status: 403,
      error: 'FORBIDDEN',
    });
  }

  const existing = await prisma.providerProfile.findUnique({ where: { userId } });
  if (existing) {
    throw new AppError('Provider profile already exists.', {
      status: 409,
      error: 'PROFILE_EXISTS',
    });
  }

  return prisma.providerProfile.create({
    data: {
      userId,
      businessName: input.businessName,
      description: input.description ?? null,
      profileImage: input.profileImage ?? null,
      phone: input.phone,
      email: input.email.toLowerCase(),
      province: input.province,
      city: input.city,
      area: input.area ?? null,
      yearsOfExperience: input.yearsOfExperience ?? 0,
      verificationStatus: 'PENDING',
    },
    select: providerCardSelect,
  });
}

export async function updateProviderProfile(userId, input) {
  const existing = await prisma.providerProfile.findUnique({ where: { userId } });
  if (!existing) {
    throw new AppError('Provider profile not found.', {
      status: 404,
      error: 'PROFILE_NOT_FOUND',
    });
  }

  return prisma.providerProfile.update({
    where: { userId },
    data: {
      ...(input.businessName !== undefined ? { businessName: input.businessName } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.profileImage !== undefined ? { profileImage: input.profileImage } : {}),
      ...(input.phone !== undefined ? { phone: input.phone } : {}),
      ...(input.email !== undefined ? { email: input.email.toLowerCase() } : {}),
      ...(input.province !== undefined ? { province: input.province } : {}),
      ...(input.city !== undefined ? { city: input.city } : {}),
      ...(input.area !== undefined ? { area: input.area } : {}),
      ...(input.yearsOfExperience !== undefined
        ? { yearsOfExperience: input.yearsOfExperience }
        : {}),
    },
    select: providerCardSelect,
  });
}
