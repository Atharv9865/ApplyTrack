import mongoose from 'mongoose';
import { APPLICATION_STATUSES, JOB_TYPES } from '../models/Application.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ALLOWED_APPLICATION_FIELDS = [
  'companyName',
  'jobRole',
  'jobType',
  'location',
  'salary',
  'applicationDate',
  'status',
  'description',
  'jobUrl',
];

export function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

export function isValidEmail(email) {
  return EMAIL_REGEX.test(normalizeEmail(email));
}

export function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

export function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateRegisterInput({ name, email, password }) {
  const errors = [];

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    errors.push('Name must be at least 2 characters long.');
  } else if (name.trim().length > 80) {
    errors.push('Name cannot exceed 80 characters.');
  }

  if (!email || !isValidEmail(email)) {
    errors.push('Please provide a valid email address.');
  }

  if (!password || typeof password !== 'string' || password.length < 6) {
    errors.push('Password must be at least 6 characters long.');
  } else if (password.length > 128) {
    errors.push('Password cannot exceed 128 characters.');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

export function validateLoginInput({ email, password }) {
  const errors = [];

  if (!email || !isValidEmail(email)) {
    errors.push('Please provide a valid email address.');
  }

  if (!password || typeof password !== 'string') {
    errors.push('Password is required.');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validates and extracts only allowlisted application fields for create/update.
 * Prevents unexpected or ownership fields (such as `user`) from entering persistence payloads.
 */
export function validateApplicationInput(body, { isUpdate = false } = {}) {
  const errors = [];
  const payload = {};

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return {
      isValid: false,
      errors: ['Request body must be a JSON object.'],
      payload: {},
    };
  }

  if (!isUpdate || body.companyName !== undefined) {
    if (typeof body.companyName !== 'string' || !body.companyName.trim()) {
      errors.push('Company name is required.');
    } else if (body.companyName.trim().length > 120) {
      errors.push('Company name cannot exceed 120 characters.');
    } else {
      payload.companyName = body.companyName.trim();
    }
  }

  if (!isUpdate || body.jobRole !== undefined) {
    if (typeof body.jobRole !== 'string' || !body.jobRole.trim()) {
      errors.push('Job role is required.');
    } else if (body.jobRole.trim().length > 120) {
      errors.push('Job role cannot exceed 120 characters.');
    } else {
      payload.jobRole = body.jobRole.trim();
    }
  }

  if (body.jobType !== undefined) {
    if (!JOB_TYPES.includes(body.jobType)) {
      errors.push(`Job type must be one of: ${JOB_TYPES.join(', ')}.`);
    } else {
      payload.jobType = body.jobType;
    }
  }

  if (body.status !== undefined) {
    if (!APPLICATION_STATUSES.includes(body.status)) {
      errors.push(`Status must be one of: ${APPLICATION_STATUSES.join(', ')}.`);
    } else {
      payload.status = body.status;
    }
  }

  if (body.location !== undefined) {
    if (typeof body.location !== 'string') {
      errors.push('Location must be a string.');
    } else if (body.location.trim().length > 120) {
      errors.push('Location cannot exceed 120 characters.');
    } else {
      payload.location = body.location.trim();
    }
  }

  if (body.salary !== undefined) {
    if (typeof body.salary !== 'string') {
      errors.push('Salary must be a string.');
    } else if (body.salary.trim().length > 80) {
      errors.push('Salary cannot exceed 80 characters.');
    } else {
      payload.salary = body.salary.trim();
    }
  }

  if (body.description !== undefined) {
    if (typeof body.description !== 'string') {
      errors.push('Description must be a string.');
    } else if (body.description.trim().length > 3000) {
      errors.push('Description cannot exceed 3000 characters.');
    } else {
      payload.description = body.description.trim();
    }
  }

  if (body.jobUrl !== undefined) {
    if (typeof body.jobUrl !== 'string') {
      errors.push('Job URL must be a string.');
    } else {
      const trimmedUrl = body.jobUrl.trim();
      if (trimmedUrl && !isValidHttpUrl(trimmedUrl)) {
        errors.push('Job URL must be a valid http:// or https:// URL.');
      } else {
        payload.jobUrl = trimmedUrl;
      }
    }
  }

  if (body.applicationDate !== undefined && body.applicationDate !== '') {
    const parsedDate = new Date(body.applicationDate);
    if (Number.isNaN(parsedDate.getTime())) {
      errors.push('Application date must be a valid date.');
    } else {
      payload.applicationDate = parsedDate;
    }
  }

  if (isUpdate && errors.length === 0) {
    const hasEditableField = ALLOWED_APPLICATION_FIELDS.some(
      (field) => payload[field] !== undefined
    );
    if (!hasEditableField) {
      errors.push('Provide at least one valid application field to update.');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    payload,
  };
}
