import { prisma } from '../config/db.js';
import { AppError } from '../utils/AppError.js';
import { toPublicUser, PUBLIC_USER_FIELDS } from '../utils/userMapper.js';

export async function getProfile(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: PUBLIC_USER_FIELDS,
  });

  if (!user) {
    throw new AppError('User not found.', { status: 404, error: 'NOT_FOUND' });
  }

  return toPublicUser(user);
}

export async function updateProfile(userId, data) {
  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      ...(data.fullName !== undefined ? { fullName: data.fullName.trim() } : {}),
      ...(data.phone !== undefined ? { phone: data.phone } : {}),
      ...(data.avatarUrl !== undefined ? { avatarUrl: data.avatarUrl } : {}),
    },
    select: PUBLIC_USER_FIELDS,
  });

  return toPublicUser(user);
}
