const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLoginForm({ email, password }) {
  const errors = {};

  if (!email.trim() || !EMAIL_REGEX.test(email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  }

  return errors;
}

export function validateRegisterForm({ name, email, password, confirmPassword }) {
  const errors = {};

  if (!name.trim() || name.trim().length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  } else if (name.trim().length > 80) {
    errors.name = 'Name cannot exceed 80 characters.';
  }

  if (!email.trim() || !EMAIL_REGEX.test(email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password || password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  if (confirmPassword !== password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

export function validateApplicationForm(values) {
  const errors = {};

  if (!values.companyName.trim()) {
    errors.companyName = 'Company name is required.';
  } else if (values.companyName.trim().length > 120) {
    errors.companyName = 'Company name cannot exceed 120 characters.';
  }

  if (!values.jobRole.trim()) {
    errors.jobRole = 'Job role is required.';
  } else if (values.jobRole.trim().length > 120) {
    errors.jobRole = 'Job role cannot exceed 120 characters.';
  }

  if (values.jobUrl.trim()) {
    try {
      const parsed = new URL(values.jobUrl.trim());
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        errors.jobUrl = 'URL must begin with http:// or https://.';
      }
    } catch {
      errors.jobUrl = 'Enter a valid URL (e.g., https://company.com/jobs).';
    }
  }

  if (values.applicationDate) {
    const parsedDate = new Date(values.applicationDate);
    if (Number.isNaN(parsedDate.getTime())) {
      errors.applicationDate = 'Please select a valid application date.';
    }
  }

  return errors;
}
