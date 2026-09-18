import crypto from 'crypto';
import { prisma } from '../config/db.js';
import { AppError } from '../utils/AppError.js';
import { hashPassword, comparePassword } from '../utils/password.js';
import { signToken } from '../utils/jwt.js';
import { toPublicUser, PUBLIC_USER_FIELDS } from '../utils/userMapper.js';
import { sendEmail } from './emailService.js';

function buildAuthResponse(user) {
  const token = signToken({
    sub: user.id,
    role: user.role,
    email: user.email,
  });

  return {
    token,
    user: toPublicUser(user),
  };
}

export async function registerUser(input) {
  const email = input.email.toLowerCase().trim();

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new AppError('An account with this email already exists.', {
      status: 409,
      error: 'EMAIL_EXISTS',
    });
  }

  // Never allow ADMIN self-registration
  const role = input.role === 'PROVIDER' ? 'PROVIDER' : 'CUSTOMER';

  const passwordHash = await hashPassword(input.password);

  const user = await prisma.$transaction(async (tx) => {
    const createdUser = await tx.user.create({
      data: {
        email,
        passwordHash,
        fullName: input.fullName.trim(),
        phone: input.phone || null,
        role,
      },
      select: PUBLIC_USER_FIELDS,
    });

    if (role === 'PROVIDER') {
      await tx.providerProfile.create({
        data: {
          userId: createdUser.id,
          businessName: input.businessName?.trim() || `${input.fullName.trim()}'s Services`,
          phone: input.phone || '9800000000',
          email: email,
          province: input.province?.trim() || 'Bagmati',
          city: input.city?.trim() || 'Kathmandu',
          area: input.area?.trim() || null,
          description: input.description?.trim() || 'Professional service provider on StuHelper.',
          yearsOfExperience: input.yearsOfExperience ? Number(input.yearsOfExperience) : 1,
          verificationStatus: 'PENDING',
        },
      });
    }

    return createdUser;
  });

  await sendEmail({
    to: user.email,
    subject: 'Welcome to StuHelper',
    text: `Hi ${user.fullName}, your account has been created.`,
  });

  return buildAuthResponse(user);
}

export async function loginUser({ email, password }) {
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase().trim() },
  });

  if (!user) {
    throw new AppError('Invalid email or password.', {
      status: 401,
      error: 'INVALID_CREDENTIALS',
    });
  }

  if (!user.isActive) {
    throw new AppError('This account has been deactivated.', {
      status: 403,
      error: 'ACCOUNT_INACTIVE',
    });
  }

  const valid = await comparePassword(password, user.passwordHash);
  if (!valid) {
    throw new AppError('Invalid email or password.', {
      status: 401,
      error: 'INVALID_CREDENTIALS',
    });
  }

  return buildAuthResponse(user);
}

export async function getCurrentUser(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: PUBLIC_USER_FIELDS,
  });

  if (!user) {
    throw new AppError('User not found.', { status: 404, error: 'NOT_FOUND' });
  }

  return toPublicUser(user);
}

export async function forgotPassword(email) {
  const normalized = email.toLowerCase().trim();
  const user = await prisma.user.findUnique({ where: { email: normalized } });

  // Always return the same message to avoid email enumeration
  const message =
    'If an account exists for that email, password reset instructions have been sent.';

  if (!user || !user.isActive) {
    return { message };
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordResetToken: tokenHash,
      passwordResetExpires: expires,
    },
  });

  const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password?token=${rawToken}`;

  await sendEmail({
    to: user.email,
    subject: 'Reset your StuHelper password',
    text: `Reset your password using this link (valid 1 hour): ${resetUrl}`,
  });

  // In development, include token so the flow is testable without email
  if (process.env.NODE_ENV !== 'production') {
    return { message, resetToken: rawToken };
  }

  return { message };
}

export async function resetPassword({ token, password }) {
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

  const user = await prisma.user.findFirst({
    where: {
      passwordResetToken: tokenHash,
      passwordResetExpires: { gt: new Date() },
    },
  });

  if (!user) {
    throw new AppError('Invalid or expired reset token.', {
      status: 400,
      error: 'INVALID_RESET_TOKEN',
    });
  }

  const passwordHash = await hashPassword(password);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash,
      passwordResetToken: null,
      passwordResetExpires: null,
    },
  });

  return { message: 'Password updated successfully. You can now sign in.' };
}
