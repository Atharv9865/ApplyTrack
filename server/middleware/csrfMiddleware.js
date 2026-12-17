import { ApiError } from '../utils/ApiError.js';

const STATE_CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export function getAllowedOrigins() {
  const configured = process.env.CLIENT_URL;
  if (configured) {
    return configured
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean);
  }

  if (process.env.NODE_ENV === 'production') {
    return [];
  }

  return ['http://localhost:5173'];
}

/**
 * Defense-in-depth CSRF protection for cookie-authenticated endpoints.
 * When a browser sends an Origin or Referer header on a state-changing request,
 * ensure it matches an explicitly allowed frontend origin.
 */
export function verifyCsrfOrigin(req, _res, next) {
  if (!STATE_CHANGING_METHODS.has(req.method)) {
    return next();
  }

  const allowedOrigins = getAllowedOrigins();
  const originHeader = req.headers.origin;

  if (originHeader) {
    if (!allowedOrigins.includes(originHeader)) {
      return next(new ApiError(403, 'Forbidden: untrusted request origin.'));
    }
    return next();
  }

  const refererHeader = req.headers.referer;
  if (refererHeader) {
    try {
      const refererOrigin = new URL(refererHeader).origin;
      if (!allowedOrigins.includes(refererOrigin)) {
        return next(new ApiError(403, 'Forbidden: untrusted request referer.'));
      }
    } catch {
      return next(new ApiError(403, 'Forbidden: invalid request referer.'));
    }
  }

  return next();
}
