import { ApiError } from '../utils/ApiError.js';

export function notFound(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error.';
  let errors = err.errors || null;

  // Mongoose schema validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    const validationMessages = Object.values(err.errors).map((item) => item.message);
    message = validationMessages[0] || 'Validation failed.';
    errors = validationMessages;
  }

  // Mongoose invalid ObjectId cast error
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path || 'identifier'} format.`;
  }

  // MongoDB duplicate key error (e.g., unique email race condition)
  if (err.code === 11000) {
    statusCode = 409;
    const duplicateField = Object.keys(err.keyPattern || err.keyValue || {})[0];
    if (duplicateField === 'email') {
      message = 'An account with this email already exists.';
    } else if (duplicateField) {
      message = `Duplicate value for ${duplicateField}.`;
    } else {
      message = 'Duplicate record already exists.';
    }
  }

  // JWT errors that bypass route-level checks
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Invalid or expired authentication token.';
  }

  // Never expose internal details for unexpected 500 errors
  if (statusCode >= 500 && process.env.NODE_ENV === 'production') {
    message = 'An unexpected server error occurred.';
  }

  if (statusCode >= 500 && process.env.NODE_ENV !== 'test') {
    console.error('Server error:', err);
  }

  const payload = {
    success: false,
    message,
  };

  if (errors) {
    payload.errors = errors;
  }

  res.status(statusCode).json(payload);
}
