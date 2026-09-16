import { prisma } from '../config/db.js';
import { AppError } from '../utils/AppError.js';
import { parsePagination, toNumberOrNull } from '../utils/helpers.js';

const serviceSelect = {
  id: true,
  providerId: true,
  categoryId: true,
  name: true,
  description: true,
  price: true,
  pricingType: true,
  duration: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  category: { select: { id: true, name: true, slug: true, icon: true } },
  provider: {
    select: {
      id: true,
      businessName: true,
      city: true,
      province: true,
      area: true,
      averageRating: true,
      reviewCount: true,
      verificationStatus: true,
      profileImage: true,
    },
  },
};

async function requireOwnedProvider(userId) {
  const provider = await prisma.providerProfile.findUnique({ where: { userId } });
  if (!provider) {
    throw new AppError('Create a provider profile before managing services.', {
      status: 400,
      error: 'PROFILE_REQUIRED',
    });
  }
  return provider;
}

export async function listServices(query = {}) {
  const { page, limit, skip } = parsePagination(query);
  const minPrice = toNumberOrNull(query.minPrice);
  const maxPrice = toNumberOrNull(query.maxPrice);

  const where = {
    isActive: query.includeInactive === 'true' ? undefined : true,
    ...(query.categoryId ? { categoryId: query.categoryId } : {}),
    ...(query.category
      ? {
          category: {
            OR: [
              { slug: query.category },
              { name: { equals: query.category, mode: 'insensitive' } },
            ],
          },
        }
      : {}),
    ...(query.providerId ? { providerId: query.providerId } : {}),
    ...(query.city
      ? { provider: { city: { equals: query.city, mode: 'insensitive' } } }
      : {}),
    ...(query.q
      ? {
          OR: [
            { name: { contains: query.q, mode: 'insensitive' } },
            { description: { contains: query.q, mode: 'insensitive' } },
          ],
        }
      : {}),
    ...((minPrice != null || maxPrice != null) && {
      price: {
        ...(minPrice != null ? { gte: minPrice } : {}),
        ...(maxPrice != null ? { lte: maxPrice } : {}),
      },
    }),
  };

  const [total, items] = await Promise.all([
    prisma.service.count({ where }),
    prisma.service.findMany({
      where,
      select: serviceSelect,
      orderBy: [{ price: 'asc' }, { name: 'asc' }],
      skip,
      take: limit,
    }),
  ]);

  return {
    items: items.map((s) => ({
      ...s,
      price: Number(s.price),
      provider: {
        ...s.provider,
        isVerified: s.provider.verificationStatus === 'APPROVED',
      },
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getServiceById(id) {
  const service = await prisma.service.findUnique({
    where: { id },
    select: serviceSelect,
  });

  if (!service || !service.isActive) {
    throw new AppError('Service not found.', { status: 404, error: 'NOT_FOUND' });
  }

  return {
    ...service,
    price: Number(service.price),
    provider: {
      ...service.provider,
      isVerified: service.provider.verificationStatus === 'APPROVED',
    },
  };
}

export async function createService(userId, input) {
  const provider = await requireOwnedProvider(userId);

  const category = await prisma.category.findFirst({
    where: { id: input.categoryId, isActive: true },
  });
  if (!category) {
    throw new AppError('Category not found.', { status: 404, error: 'NOT_FOUND' });
  }

  const service = await prisma.service.create({
    data: {
      providerId: provider.id,
      categoryId: input.categoryId,
      name: input.name,
      description: input.description ?? null,
      price: input.price,
      pricingType: input.pricingType || 'STARTING_FROM',
      duration: input.duration ?? null,
      isActive: input.isActive ?? true,
    },
    select: serviceSelect,
  });

  return { ...service, price: Number(service.price) };
}

export async function updateService(userId, serviceId, input) {
  const provider = await requireOwnedProvider(userId);
  const existing = await prisma.service.findUnique({ where: { id: serviceId } });

  if (!existing || existing.providerId !== provider.id) {
    throw new AppError('Service not found.', { status: 404, error: 'NOT_FOUND' });
  }

  if (input.categoryId) {
    const category = await prisma.category.findFirst({
      where: { id: input.categoryId, isActive: true },
    });
    if (!category) {
      throw new AppError('Category not found.', { status: 404, error: 'NOT_FOUND' });
    }
  }

  const service = await prisma.service.update({
    where: { id: serviceId },
    data: input,
    select: serviceSelect,
  });

  return { ...service, price: Number(service.price) };
}

export async function deactivateService(userId, serviceId) {
  const provider = await requireOwnedProvider(userId);
  const existing = await prisma.service.findUnique({ where: { id: serviceId } });

  if (!existing || existing.providerId !== provider.id) {
    throw new AppError('Service not found.', { status: 404, error: 'NOT_FOUND' });
  }

  const service = await prisma.service.update({
    where: { id: serviceId },
    data: { isActive: false },
    select: serviceSelect,
  });

  return { ...service, price: Number(service.price) };
}
