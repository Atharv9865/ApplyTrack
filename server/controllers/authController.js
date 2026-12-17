import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  AUTH_COOKIE_NAME,
  generateAuthToken,
  getAuthCookieOptions,
  getClearCookieOptions,
} from '../utils/token.js';
import {
  normalizeEmail,
  validateLoginInput,
  validateRegisterInput,
} from '../utils/validators.js';

function formatUserResponse(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}

/**
 * @route   POST /api/auth/register
 * @access  Public
 */
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const validation = validateRegisterInput({ name, email, password });
  if (!validation.isValid) {
    throw new ApiError(400, validation.errors[0], validation.errors);
  }

  const normalizedEmail = normalizeEmail(email);

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password,
  });

  const token = generateAuthToken(user._id.toString());
  res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());

  res.status(201).json({
    success: true,
    message: 'Registration successful.',
    data: {
      user: formatUserResponse(user),
    },
  });
});

/**
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const validation = validateLoginInput({ email, password });
  if (!validation.isValid) {
    throw new ApiError(400, validation.errors[0], validation.errors);
  }

  const normalizedEmail = normalizeEmail(email);

  // Explicitly select password hash only for credential verification.
  const user = await User.findOne({ email: normalizedEmail }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const token = generateAuthToken(user._id.toString());
  res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());

  res.status(200).json({
    success: true,
    message: 'Login successful.',
    data: {
      user: formatUserResponse(user),
    },
  });
});

/**
 * @route   POST /api/auth/logout
 * @access  Public
 */
export const logout = (_req, res) => {
  res.clearCookie(AUTH_COOKIE_NAME, getClearCookieOptions());

  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
};

/**
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getMe = (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      user: formatUserResponse(req.user),
    },
  });
};
