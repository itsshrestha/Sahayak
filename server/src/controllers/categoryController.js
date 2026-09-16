import * as categoryService from '../services/categoryService.js';
import { success } from '../utils/apiResponse.js';

export async function list(req, res, next) {
  try {
    const includeInactive = req.user?.role === 'ADMIN' && req.query.includeInactive === 'true';
    const data = await categoryService.listCategories({ includeInactive });
    return success(res, { message: 'Categories loaded', data });
  } catch (err) {
    return next(err);
  }
}

export async function getById(req, res, next) {
  try {
    const data = await categoryService.getCategory(req.params.id);
    return success(res, { message: 'Category loaded', data });
  } catch (err) {
    return next(err);
  }
}

export async function create(req, res, next) {
  try {
    const data = await categoryService.createCategory(req.validated);
    return success(res, { status: 201, message: 'Category created', data });
  } catch (err) {
    return next(err);
  }
}

export async function update(req, res, next) {
  try {
    const data = await categoryService.updateCategory(req.params.id, req.validated);
    return success(res, { message: 'Category updated', data });
  } catch (err) {
    return next(err);
  }
}

export async function remove(req, res, next) {
  try {
    const data = await categoryService.deleteCategory(req.params.id);
    return success(res, { message: 'Category removed', data });
  } catch (err) {
    return next(err);
  }
}
