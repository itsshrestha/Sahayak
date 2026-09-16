export class AppError extends Error {
  constructor(message, { status = 400, error = 'BAD_REQUEST' } = {}) {
    super(message);
    this.status = status;
    this.error = error;
    this.isOperational = true;
  }
}
