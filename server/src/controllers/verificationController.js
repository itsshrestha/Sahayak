import * as verificationService from '../services/verificationService.js';
import { success } from '../utils/apiResponse.js';

export async function submitVerificationHandler(req, res, next) {
  try {
    const userId = req.user.id;
    const { documentUrl, notes } = req.body;

    const request = await verificationService.submitVerificationRequest({
      userId,
      documentUrl,
      notes,
    });

    return success(res, {
      message: 'Verification document submitted successfully.',
      data: request,
    }, 201);
  } catch (err) {
    next(err);
  }
}

export async function getVerificationStatusHandler(req, res, next) {
  try {
    const userId = req.user.id;

    const statusInfo = await verificationService.getVerificationStatus({ userId });

    return success(res, {
      message: 'Verification status retrieved.',
      data: statusInfo,
    });
  } catch (err) {
    next(err);
  }
}

export async function listVerificationRequestsHandler(req, res, next) {
  try {
    const { status, page, limit } = req.query;

    const result = await verificationService.listVerificationRequests({
      status,
      page,
      limit,
    });

    return success(res, {
      message: 'Verification requests retrieved successfully.',
      data: result.data,
      pagination: result.pagination,
    });
  } catch (err) {
    next(err);
  }
}

export async function reviewVerificationRequestHandler(req, res, next) {
  try {
    const { id } = req.params;
    const { status, reviewNotes } = req.body;

    const result = await verificationService.reviewVerificationRequest({
      requestId: id,
      status,
      reviewNotes,
    });

    return success(res, {
      message: `Verification request ${status.toLowerCase()} successfully.`,
      data: result,
    });
  } catch (err) {
    next(err);
  }
}
