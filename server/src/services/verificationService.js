import { prisma } from '../config/db.js';
import { AppError } from '../utils/AppError.js';

/**
 * Submit or update a provider verification document request.
 */
export async function submitVerificationRequest({ userId, documentUrl, notes }) {
  const provider = await prisma.providerProfile.findUnique({
    where: { userId },
  });

  if (!provider) {
    throw new AppError('Provider profile not found.', { status: 404, error: 'NOT_FOUND' });
  }

  // Transaction: Create verification request and update provider status to PENDING
  const result = await prisma.$transaction(async (tx) => {
    const request = await tx.verificationRequest.create({
      data: {
        userId,
        providerId: provider.id,
        documentUrl: documentUrl || null,
        notes: notes || null,
        status: 'PENDING',
      },
    });

    await tx.providerProfile.update({
      where: { id: provider.id },
      data: {
        verificationStatus: 'PENDING',
        rejectionReason: null,
      },
    });

    return request;
  });

  return result;
}

/**
 * Get current verification status and history for a provider.
 */
export async function getVerificationStatus({ userId }) {
  const provider = await prisma.providerProfile.findUnique({
    where: { userId },
  });

  if (!provider) {
    throw new AppError('Provider profile not found.', { status: 404, error: 'NOT_FOUND' });
  }

  const latestRequest = await prisma.verificationRequest.findFirst({
    where: { providerId: provider.id },
    orderBy: { createdAt: 'desc' },
  });

  return {
    providerId: provider.id,
    businessName: provider.businessName,
    verificationStatus: provider.verificationStatus,
    rejectionReason: provider.rejectionReason,
    isVerified: provider.verificationStatus === 'APPROVED',
    latestRequest,
  };
}

/**
 * List verification requests for Admin approval queue.
 */
export async function listVerificationRequests({ status = 'PENDING', page = 1, limit = 10 }) {
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
  const skip = (pageNum - 1) * limitNum;

  const where = status ? { status } : {};

  const [total, requests] = await Promise.all([
    prisma.verificationRequest.count({ where }),
    prisma.verificationRequest.findMany({
      where,
      skip,
      take: limitNum,
      orderBy: { createdAt: 'desc' },
      include: {
        provider: {
          select: {
            id: true,
            businessName: true,
            city: true,
            province: true,
            phone: true,
            email: true,
            yearsOfExperience: true,
            verificationStatus: true,
            user: { select: { fullName: true, avatarUrl: true } },
          },
        },
      },
    }),
  ]);

  return {
    data: requests,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum) || 1,
    },
  };
}

/**
 * Review (Approve/Reject) a verification request by Admin.
 */
export async function reviewVerificationRequest({ requestId, status, reviewNotes }) {
  if (!['APPROVED', 'REJECTED'].includes(status)) {
    throw new AppError('Invalid review status. Must be APPROVED or REJECTED.', {
      status: 400,
      error: 'INVALID_INPUT',
    });
  }

  const request = await prisma.verificationRequest.findUnique({
    where: { id: requestId },
  });

  if (!request) {
    throw new AppError('Verification request not found.', { status: 404, error: 'NOT_FOUND' });
  }

  const result = await prisma.$transaction(async (tx) => {
    const updatedRequest = await tx.verificationRequest.update({
      where: { id: requestId },
      data: {
        status,
        reviewedAt: new Date(),
        reviewNotes: reviewNotes || null,
      },
    });

    const updatedProvider = await tx.providerProfile.update({
      where: { id: request.providerId },
      data: {
        verificationStatus: status,
        rejectionReason: status === 'REJECTED' ? reviewNotes || 'Verification request was declined.' : null,
      },
    });

    return { request: updatedRequest, provider: updatedProvider };
  });

  return result;
}
