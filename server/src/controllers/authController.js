import * as authService from '../services/authService.js';
import { success } from '../utils/apiResponse.js';

export async function register(req, res, next) {
  try {
    const data = await authService.registerUser(req.validated);
    return success(res, {
      status: 201,
      message: 'Account created successfully.',
      data,
    });
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const data = await authService.loginUser(req.validated);
    return success(res, {
      message: 'Logged in successfully.',
      data,
    });
  } catch (err) {
    return next(err);
  }
}

export async function logout(_req, res) {
  return success(res, {
    message: 'Logged out successfully. Clear the token on the client.',
    data: null,
  });
}

export async function me(req, res, next) {
  try {
    const data = await authService.getCurrentUser(req.user.id);
    return success(res, {
      message: 'Current user',
      data,
    });
  } catch (err) {
    return next(err);
  }
}

export async function forgotPassword(req, res, next) {
  try {
    const data = await authService.forgotPassword(req.validated.email);
    return success(res, {
      message: data.message,
      data: process.env.NODE_ENV !== 'production' && data.resetToken
        ? { resetToken: data.resetToken }
        : null,
    });
  } catch (err) {
    return next(err);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const data = await authService.resetPassword(req.validated);
    return success(res, {
      message: data.message,
      data: null,
    });
  } catch (err) {
    return next(err);
  }
}
