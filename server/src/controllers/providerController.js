import * as providerService from '../services/providerService.js';
import { success } from '../utils/apiResponse.js';

export async function list(req, res, next) {
  try {
    const data = await providerService.searchProviders(req.query);
    return success(res, { message: 'Providers loaded', data });
  } catch (err) {
    return next(err);
  }
}

export async function getById(req, res, next) {
  try {
    const data = await providerService.getProviderById(req.params.id);
    return success(res, { message: 'Provider loaded', data });
  } catch (err) {
    return next(err);
  }
}

export async function getMe(req, res, next) {
  try {
    const data = await providerService.getMyProviderProfile(req.user.id);
    return success(res, { message: 'Provider profile loaded', data });
  } catch (err) {
    return next(err);
  }
}

export async function createProfile(req, res, next) {
  try {
    const data = await providerService.createProviderProfile(req.user.id, req.validated);
    return success(res, {
      status: 201,
      message: 'Provider profile created. Verification is pending.',
      data,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const data = await providerService.updateProviderProfile(req.user.id, req.validated);
    return success(res, { message: 'Provider profile updated', data });
  } catch (err) {
    return next(err);
  }
}
