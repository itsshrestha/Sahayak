import * as favoriteService from '../services/favoriteService.js';
import { success } from '../utils/apiResponse.js';

export async function toggleFavoriteHandler(req, res, next) {
  try {
    const { providerId } = req.body;
    const customerId = req.user.id;

    const result = await favoriteService.toggleFavorite({
      customerId,
      providerId,
    });

    return success(res, {
      message: result.message,
      data: { isFavorite: result.isFavorite },
    });
  } catch (err) {
    next(err);
  }
}

export async function checkFavoriteStatusHandler(req, res, next) {
  try {
    const { providerId } = req.params;
    const customerId = req.user.id;

    const result = await favoriteService.checkFavoriteStatus({
      customerId,
      providerId,
    });

    return success(res, {
      message: 'Favorite status retrieved.',
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

export async function getCustomerFavoritesHandler(req, res, next) {
  try {
    const customerId = req.user.id;
    const { page, limit } = req.query;

    const result = await favoriteService.getFavoritesForCustomer({
      customerId,
      page,
      limit,
    });

    return success(res, {
      message: 'Favorite providers retrieved successfully.',
      data: result.data,
      pagination: result.pagination,
    });
  } catch (err) {
    next(err);
  }
}
