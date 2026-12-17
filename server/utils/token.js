import jwt from 'jsonwebtoken';

export const AUTH_COOKIE_NAME = 'token';
const DEFAULT_EXPIRES_IN = '7d';
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not defined in environment variables.');
  }
  return secret;
}

/**
 * Converts short duration strings like "7d", "24h", "30m", "60s" to milliseconds
 * so cookie maxAge stays aligned with JWT expiration.
 */
export function parseDurationToMs(duration = DEFAULT_EXPIRES_IN) {
  if (typeof duration === 'number' && Number.isFinite(duration)) {
    return duration * 1000;
  }

  const match = String(duration).trim().match(/^(\d+)([smhd])$/i);
  if (!match) {
    return SEVEN_DAYS_MS;
  }

  const value = Number(match[1]);
  const unit = match[2].toLowerCase();
  const multipliers = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };

  return value * multipliers[unit];
}

export function generateAuthToken(userId) {
  const expiresIn = process.env.JWT_EXPIRES_IN || DEFAULT_EXPIRES_IN;
  return jwt.sign({ id: userId }, getJwtSecret(), { expiresIn });
}

export function verifyAuthToken(token) {
  return jwt.verify(token, getJwtSecret());
}

function getBaseCookieOptions() {
  const isProduction = process.env.NODE_ENV === 'production';

  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProduction,
    path: '/',
  };
}

export function getAuthCookieOptions() {
  const expiresIn = process.env.JWT_EXPIRES_IN || DEFAULT_EXPIRES_IN;
  return {
    ...getBaseCookieOptions(),
    maxAge: parseDurationToMs(expiresIn),
  };
}

/**
 * Express clearCookie requires matching cookie attributes (httpOnly, sameSite, secure, path)
 * without maxAge/expires so browsers reliably delete the cookie on logout.
 */
export function getClearCookieOptions() {
  return getBaseCookieOptions();
}
