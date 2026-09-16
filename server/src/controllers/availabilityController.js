import * as availabilityService from '../services/availabilityService.js';
import { success } from '../utils/apiResponse.js';

export async function getPublicAvailability(req, res, next) {
  try {
    const data = await availabilityService.getAvailabilityByProviderId(req.params.id);
    return success(res, { message: 'Availability loaded', data });
  } catch (err) {
    return next(err);
  }
}

export async function getPublicSlots(req, res, next) {
  try {
    const data = await availabilityService.getAvailableSlots(req.params.id, {
      date: req.query.date,
      duration: req.query.duration,
      serviceId: req.query.serviceId,
    });
    return success(res, { message: 'Available slots loaded', data });
  } catch (err) {
    return next(err);
  }
}

export async function getMine(req, res, next) {
  try {
    const data = await availabilityService.getMyAvailability(req.user.id);
    return success(res, { message: 'Your availability loaded', data });
  } catch (err) {
    return next(err);
  }
}

export async function setMine(req, res, next) {
  try {
    const data = await availabilityService.setWeeklyAvailability(
      req.user.id,
      req.validated.windows
    );
    return success(res, {
      status: 201,
      message: 'Weekly availability saved.',
      data,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateMine(req, res, next) {
  try {
    const data = await availabilityService.updateAvailabilityWindow(
      req.user.id,
      req.validated
    );
    return success(res, { message: 'Availability window updated.', data });
  } catch (err) {
    return next(err);
  }
}

export async function addBlockedDate(req, res, next) {
  try {
    const data = await availabilityService.createBlockedDate(req.user.id, req.validated);
    return success(res, {
      status: 201,
      message: 'Blocked date added.',
      data,
    });
  } catch (err) {
    return next(err);
  }
}

export async function removeBlockedDate(req, res, next) {
  try {
    const data = await availabilityService.deleteBlockedDate(
      req.user.id,
      req.params.id
    );
    return success(res, { message: 'Blocked date removed.', data });
  } catch (err) {
    return next(err);
  }
}
