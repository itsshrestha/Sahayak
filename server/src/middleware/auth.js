import { prisma } from '../config/db.js';
import { AppError } from '../utils/AppError.js';
import { verifyToken } from '../utils/jwt.js';
import { PUBLIC_USER_FIELDS } from '../utils/userMapper.js';

export async function authenticate(req, _res, next) {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      throw new AppError('Authentication required.', {
        status: 401,
        error: 'UNAUTHORIZED',
      });
    }

    const token = header.slice(7);
    let decoded;

    try {
      decoded = verifyToken(token);
    } catch {
      throw new AppError('Invalid or expired token.', {
        status: 401,
        error: 'UNAUTHORIZED',
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.sub },
      select: PUBLIC_USER_FIELDS,
    });

    if (!user || !user.isActive) {
      throw new AppError('Account is inactive or not found.', {
        status: 401,
        error: 'UNAUTHORIZED',
      });
    }

    req.user = user;
    return next();
  } catch (err) {
    return next(err);
  }
}

export function optionalAuth(req, _res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return next();
  }
  return authenticate(req, _res, next);
}

export function authorize(...roles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(
        new AppError('Authentication required.', {
          status: 401,
          error: 'UNAUTHORIZED',
        })
      );
    }

    if (roles.length && !roles.includes(req.user.role)) {
      return next(
        new AppError('You do not have permission to perform this action.', {
          status: 403,
          error: 'FORBIDDEN',
        })
      );
    }

    return next();
  };
}
