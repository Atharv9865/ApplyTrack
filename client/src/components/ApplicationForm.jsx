import { useEffect, useState } from 'react';
import { APPLICATION_STATUSES, JOB_TYPES } from '../utils/constants';
import { toDateInputValue } from '../utils/formatDate';
import { validateApplicationForm } from '../utils/validators';

function buildInitialState(initialValues) {
  return {
    companyName: initialValues?.companyName || '',
    jobRole: initialValues?.jobRole || '',
    jobType: initialValues?.jobType || 'Full-time',
    location: initialValues?.location || '',
    salary: initialValues?.salary || '',
    applicationDate: toDateInputValue(initialValues?.applicationDate),
    status: initialValues?.status || 'Applied',
    description: initialValues?.description || '',
    jobUrl: initialValues?.jobUrl || '',
  };
}

export default function ApplicationForm({
  initialValues = null,
  onSubmit,
  onCancel,
  submitLabel = 'Save Application',
  isSubmitting = false,
  serverError = '',
}) {
  const [formValues, setFormValues] = useState(() => buildInitialState(initialValues));
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    setFormValues(buildInitialState(initialValues));
    setFieldErrors({});
  }, [initialValues]);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));

    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    const errors = validateApplicationForm(formValues);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    await onSubmit({
      companyName: formValues.companyName.trim(),
      jobRole: formValues.jobRole.trim(),
      jobType: formValues.jobType,
      location: formValues.location.trim(),
      salary: formValues.salary.trim(),
      applicationDate: formValues.applicationDate,
      status: formValues.status,
      description: formValues.description.trim(),
      jobUrl: formValues.jobUrl.trim(),
    });
  }

  return (
    <form className="app-form" onSubmit={handleSubmit} noValidate>
      {serverError && (
        <div className="alert alert-error" role="alert">
          {serverError}
        </div>
      )}

      <div className="form-grid">
        <div className="form-group">
          <label htmlFor="companyName" className="form-label">
            Company Name <span className="required-mark">*</span>
          </label>
          <input
            id="companyName"
            name="companyName"
            type="text"
            className={`form-control ${fieldErrors.companyName ? 'is-invalid' : ''}`}
            placeholder="e.g., Stripe, Atlassian, Google"
            value={formValues.companyName}
            onChange={handleChange}
            disabled={isSubmitting}
          />
          {fieldErrors.companyName && (
            <span className="form-error">{fieldErrors.companyName}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="jobRole" className="form-label">
            Job Role <span className="required-mark">*</span>
          </label>
          <input
            id="jobRole"
            name="jobRole"
            type="text"
            className={`form-control ${fieldErrors.jobRole ? 'is-invalid' : ''}`}
            placeholder="e.g., Software Engineer Intern"
            value={formValues.jobRole}
            onChange={handleChange}
            disabled={isSubmitting}
          />
          {fieldErrors.jobRole && (
            <span className="form-error">{fieldErrors.jobRole}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="jobType" className="form-label">
            Job Type
          </label>
          <select
            id="jobType"
            name="jobType"
            className="form-control"
            value={formValues.jobType}
            onChange={handleChange}
            disabled={isSubmitting}
          >
            {JOB_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="status" className="form-label">
            Application Status
          </label>
          <select
            id="status"
            name="status"
            className="form-control"
            value={formValues.status}
            onChange={handleChange}
            disabled={isSubmitting}
          >
            {APPLICATION_STATUSES.map((statusOption) => (
              <option key={statusOption} value={statusOption}>
                {statusOption}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="location" className="form-label">
            Location
          </label>
          <input
            id="location"
            name="location"
            type="text"
            className="form-control"
            placeholder="e.g., Bengaluru, Remote, Hybrid"
            value={formValues.location}
            onChange={handleChange}
            disabled={isSubmitting}
          />
        </div>

        <div className="form-group">
          <label htmlFor="salary" className="form-label">
            Salary / Package
          </label>
          <input
            id="salary"
            name="salary"
            type="text"
            className="form-control"
            placeholder="e.g., 14 LPA or 50,000/month"
            value={formValues.salary}
            onChange={handleChange}
            disabled={isSubmitting}
          />
        </div>

        <div className="form-group">
          <label htmlFor="applicationDate" className="form-label">
            Application Date
          </label>
          <input
            id="applicationDate"
            name="applicationDate"
            type="date"
            className={`form-control ${fieldErrors.applicationDate ? 'is-invalid' : ''}`}
            value={formValues.applicationDate}
            onChange={handleChange}
            disabled={isSubmitting}
          />
          {fieldErrors.applicationDate && (
            <span className="form-error">{fieldErrors.applicationDate}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="jobUrl" className="form-label">
            Company Website / Job URL
          </label>
          <input
            id="jobUrl"
            name="jobUrl"
            type="url"
            className={`form-control ${fieldErrors.jobUrl ? 'is-invalid' : ''}`}
            placeholder="https://company.com/careers/role"
            value={formValues.jobUrl}
            onChange={handleChange}
            disabled={isSubmitting}
          />
          {fieldErrors.jobUrl && (
            <span className="form-error">{fieldErrors.jobUrl}</span>
          )}
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="description" className="form-label">
          Job Description / Notes
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          className="form-control"
          placeholder="Key requirements, referral notes, interview rounds, or follow-up dates..."
          value={formValues.description}
          onChange={handleChange}
          disabled={isSubmitting}
        />
      </div>

      <div className="form-actions">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
