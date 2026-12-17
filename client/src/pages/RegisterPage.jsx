import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { extractApiErrorMessage } from '../services/api';
import { validateRegisterForm } from '../utils/validators';

export default function RegisterPage() {
  const [formValues, setFormValues] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register } = useAuth();
  const { showSuccess } = useToast();
  const navigate = useNavigate();

  function handleChange(event) {
    const { name, value } = event.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) {
      setServerError('');
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    const errors = validateRegisterForm(formValues);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);
    setServerError('');

    try {
      await register({
        name: formValues.name.trim(),
        email: formValues.email.trim(),
        password: formValues.password,
      });
      showSuccess('Account created! Welcome to ApplyTrack.');
      navigate('/dashboard', { replace: true });
    } catch (error) {
      setServerError(extractApiErrorMessage(error, 'Registration failed.'));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div>
      <h2 className="auth-card-title">Create your account</h2>
      <p className="auth-card-subtitle">
        Start tracking every job and internship application in one place.
      </p>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {serverError && (
          <div className="alert alert-error" role="alert">
            {serverError}
          </div>
        )}

        <div className="form-group">
          <label htmlFor="name" className="form-label">
            Full Name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            className={`form-control ${fieldErrors.name ? 'is-invalid' : ''}`}
            placeholder="Atharv Sharma"
            value={formValues.name}
            onChange={handleChange}
            disabled={isSubmitting}
          />
          {fieldErrors.name && <span className="form-error">{fieldErrors.name}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="email" className="form-label">
            Email Address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            className={`form-control ${fieldErrors.email ? 'is-invalid' : ''}`}
            placeholder="you@example.com"
            value={formValues.email}
            onChange={handleChange}
            disabled={isSubmitting}
          />
          {fieldErrors.email && <span className="form-error">{fieldErrors.email}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="password" className="form-label">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            className={`form-control ${fieldErrors.password ? 'is-invalid' : ''}`}
            placeholder="At least 6 characters"
            value={formValues.password}
            onChange={handleChange}
            disabled={isSubmitting}
          />
          {fieldErrors.password && (
            <span className="form-error">{fieldErrors.password}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="confirmPassword" className="form-label">
            Confirm Password
          </label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            className={`form-control ${fieldErrors.confirmPassword ? 'is-invalid' : ''}`}
            placeholder="Repeat your password"
            value={formValues.confirmPassword}
            onChange={handleChange}
            disabled={isSubmitting}
          />
          {fieldErrors.confirmPassword && (
            <span className="form-error">{fieldErrors.confirmPassword}</span>
          )}
        </div>

        <button
          type="submit"
          className="btn btn-primary auth-submit-btn"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Creating account...' : 'Create Account'}
        </button>
      </form>

      <p className="auth-switch-text">
        Already have an account?{' '}
        <Link to="/login" className="auth-switch-link">
          Sign in
        </Link>
      </p>
    </div>
  );
}
