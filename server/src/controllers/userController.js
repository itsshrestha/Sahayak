import * as userService from '../services/userService.js';
import { prisma } from '../config/db.js';
import { success } from '../utils/apiResponse.js';
import { AppError } from '../utils/AppError.js';

export async function getMe(req, res, next) {
  try {
    const data = await userService.getProfile(req.user.id);
    return success(res, { message: 'Profile loaded', data });
  } catch (err) {
    return next(err);
  }
}

export async function updateMe(req, res, next) {
  try {
    const data = await userService.updateProfile(req.user.id, req.validated);
    return success(res, { message: 'Profile updated successfully.', data });
  } catch (err) {
    return next(err);
  }
}

/**
 * Admin: list all users with optional role filter and search.
 */
export async function listUsersHandler(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;
    const role = req.query.role;
    const q = req.query.q;

    const where = {};
    if (role && role !== 'ALL') where.role = role;
    if (q) {
      where.OR = [
        { fullName: { contains: q, mode: 'insensitive' } },
        { email: { contains: q, mode: 'insensitive' } },
      ];
    }

    const [total, items] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          fullName: true,
          phone: true,
          role: true,
          isActive: true,
          avatarUrl: true,
          createdAt: true,
        },
      }),
    ]);

    return success(res, {
      message: 'Users retrieved.',
      data: {
        items,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit) || 1,
        },
      },
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * Admin: toggle user active/suspended status.
 */
export async function updateUserStatusHandler(req, res, next) {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (id === req.user.id) {
      throw new AppError('You cannot suspend your own account.', { status: 400, error: 'BAD_REQUEST' });
    }

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new AppError('User not found.', { status: 404, error: 'NOT_FOUND' });
    }

    if (user.role === 'ADMIN') {
      throw new AppError('Cannot suspend another admin.', { status: 403, error: 'FORBIDDEN' });
    }

    const updated = await prisma.user.update({
      where: { id },
      data: { isActive: Boolean(isActive) },
      select: { id: true, email: true, fullName: true, role: true, isActive: true },
    });

    return success(res, {
      message: `User ${updated.isActive ? 'restored' : 'suspended'} successfully.`,
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
}
