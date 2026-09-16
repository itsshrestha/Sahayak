import * as serviceService from '../services/serviceService.js';
import { success } from '../utils/apiResponse.js';

export async function list(req, res, next) {
  try {
    const data = await serviceService.listServices(req.query);
    return success(res, { message: 'Services loaded', data });
  } catch (err) {
    return next(err);
  }
}

export async function getById(req, res, next) {
  try {
    const data = await serviceService.getServiceById(req.params.id);
    return success(res, { message: 'Service loaded', data });
  } catch (err) {
    return next(err);
  }
}

export async function create(req, res, next) {
  try {
    const data = await serviceService.createService(req.user.id, req.validated);
    return success(res, { status: 201, message: 'Service created', data });
  } catch (err) {
    return next(err);
  }
}

export async function update(req, res, next) {
  try {
    const data = await serviceService.updateService(req.user.id, req.params.id, req.validated);
    return success(res, { message: 'Service updated', data });
  } catch (err) {
    return next(err);
  }
}

export async function remove(req, res, next) {
  try {
    const data = await serviceService.deactivateService(req.user.id, req.params.id);
    return success(res, { message: 'Service deactivated', data });
  } catch (err) {
    return next(err);
  }
}
