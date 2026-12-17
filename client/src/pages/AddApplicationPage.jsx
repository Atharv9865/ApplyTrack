import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ApplicationForm from '../components/ApplicationForm';
import { useToast } from '../hooks/useToast';
import { extractApiErrorMessage } from '../services/api';
import { createApplication } from '../services/applicationService';

export default function AddApplicationPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const navigate = useNavigate();
  const { showSuccess } = useToast();

  async function handleCreate(values) {
    setIsSubmitting(true);
    setServerError('');

    try {
      const created = await createApplication(values);
      showSuccess(`Added application for ${created.companyName}.`);
      navigate('/applications');
    } catch (error) {
      setServerError(extractApiErrorMessage(error, 'Failed to create application.'));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="form-page">
      <div className="page-header">
        <div>
          <Link to="/applications" className="back-link">
            &larr; Back to Applications
          </Link>
          <h1 className="page-title">Add Job Application</h1>
          <p className="page-subtitle">
            Record a new job or internship application in your tracker.
          </p>
        </div>
      </div>

      <div className="card">
        <div className="card-body">
          <ApplicationForm
            onSubmit={handleCreate}
            onCancel={() => navigate('/applications')}
            submitLabel="Create Application"
            isSubmitting={isSubmitting}
            serverError={serverError}
          />
        </div>
      </div>
    </div>
  );
}
