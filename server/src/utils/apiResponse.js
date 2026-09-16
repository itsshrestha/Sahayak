export function success(res, { status = 200, message = 'OK', data = null } = {}) {
  return res.status(status).json({
    success: true,
    message,
    data,
  });
}

export function fail(
  res,
  { status = 400, message = 'Request failed', error = 'BAD_REQUEST' } = {}
) {
  return res.status(status).json({
    success: false,
    message,
    error,
  });
}
