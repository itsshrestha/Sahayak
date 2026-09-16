import * as dashboardService from '../services/dashboardService.js';
import { success } from '../utils/apiResponse.js';

export async function getCustomerStatsHandler(req, res, next) {
  try {
    const userId = req.user.id;
    const stats = await dashboardService.getCustomerDashboardStats(userId);
    return success(res, {
      message: 'Customer dashboard stats retrieved.',
      data: stats,
    });
  } catch (err) {
    next(err);
  }
}

export async function getProviderStatsHandler(req, res, next) {
  try {
    const userId = req.user.id;
    const stats = await dashboardService.getProviderDashboardStats(userId);
    return success(res, {
      message: 'Provider dashboard stats retrieved.',
      data: stats,
    });
  } catch (err) {
    next(err);
  }
}

export async function getAdminStatsHandler(req, res, next) {
  try {
    const stats = await dashboardService.getAdminDashboardStats();
    return success(res, {
      message: 'Admin dashboard stats retrieved.',
      data: stats,
    });
  } catch (err) {
    next(err);
  }
}
