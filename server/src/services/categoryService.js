import { prisma } from '../config/db.js';
import { AppError } from '../utils/AppError.js';
import { slugify } from '../utils/helpers.js';

export async function listCategories({ includeInactive = false } = {}) {
  return prisma.category.findMany({
    where: includeInactive ? undefined : { isActive: true },
    orderBy: { name: 'asc' },
  });
}

export async function getCategory(idOrSlug) {
  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      idOrSlug
    );

  const category = await prisma.category.findFirst({
    where: isUuid
      ? { OR: [{ id: idOrSlug }, { slug: idOrSlug }] }
      : { slug: idOrSlug },
  });

  if (!category) {
    throw new AppError('Category not found.', { status: 404, error: 'NOT_FOUND' });
  }

  return category;
}

export async function createCategory(input) {
  const slug = input.slug ? slugify(input.slug) : slugify(input.name);

  const existing = await prisma.category.findFirst({
    where: { OR: [{ name: input.name }, { slug }] },
  });

  if (existing) {
    throw new AppError('A category with this name or slug already exists.', {
      status: 409,
      error: 'CATEGORY_EXISTS',
    });
  }

  return prisma.category.create({
    data: {
      name: input.name.trim(),
      slug,
      description: input.description ?? null,
      icon: input.icon ?? null,
      isActive: input.isActive ?? true,
    },
  });
}

export async function updateCategory(id, input) {
  await getCategory(id);

  const data = { ...input };
  if (input.slug) data.slug = slugify(input.slug);
  if (input.name && !input.slug) data.slug = slugify(input.name);

  try {
    return await prisma.category.update({ where: { id }, data });
  } catch {
    throw new AppError('Could not update category.', { status: 400, error: 'UPDATE_FAILED' });
  }
}

export async function deleteCategory(id) {
  await getCategory(id);

  const serviceCount = await prisma.service.count({ where: { categoryId: id } });
  if (serviceCount > 0) {
    // Soft-delete to preserve history
    return prisma.category.update({
      where: { id },
      data: { isActive: false },
    });
  }

  return prisma.category.delete({ where: { id } });
}
