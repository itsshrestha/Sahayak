import * as reviewService from '../services/reviewService.js';
import { success } from '../utils/apiResponse.js';

export async function createReviewHandler(req, res, next) {
  try {
    const { bookingId, rating, comment } = req.body;
    const customerId = req.user.id;

    const review = await reviewService.createReview({
      customerId,
      bookingId,
      rating,
      comment,
    });

    return success(res, {
      message: 'Review submitted successfully.',
      data: review,
    }, 201);
  } catch (err) {
    next(err);
  }
}

export async function getProviderReviewsHandler(req, res, next) {
  try {
    const { providerId } = req.params;
    const { page, limit } = req.query;

    const result = await reviewService.getReviewsForProvider({
      providerId,
      page,
      limit,
    });

    return success(res, {
      message: 'Provider reviews retrieved successfully.',
      data: result.data,
      pagination: result.pagination,
    });
  } catch (err) {
    next(err);
  }
}

export async function getCustomerReviewsHandler(req, res, next) {
  try {
    const customerId = req.user.id;
    const { page, limit } = req.query;

    const result = await reviewService.getReviewsForCustomer({
      customerId,
      page,
      limit,
    });

    return success(res, {
      message: 'My reviews retrieved successfully.',
      data: result.data,
      pagination: result.pagination,
    });
  } catch (err) {
    next(err);
  }
}
