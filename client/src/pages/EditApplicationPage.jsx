import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ApplicationForm from '../components/ApplicationForm';
import LoadingSpinner from '../components/LoadingSpinner';
import { useToast } from '../hooks/useToast';
import { extractApiErrorMessage } from '../services/api';
import {
  getApplicationById,
  updateApplication,
} from '../services/applicationService';

export default function EditApplicationPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showSuccess } = useToast();

  const [application, setApplication] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadApplication() {
      setIsLoading(true);
      setLoadError('');
      try {
        const data = await getApplicationById(id);
        if (isMounted) {
          setApplication(data);
        }
      } catch (error) {
        if (isMounted) {
          setLoadError(extractApiErrorMessage(error, 'Unable to load application.'));
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadApplication();

    return () => {
      isMounted = false;
    };
  }, [id]);

  async function handleUpdate(values) {
    setIsSubmitting(true);
    setServerError('');

    try {
      const updated = await updateApplication(id, values);
      showSuccess(`Updated ${updated.companyName} (${updated.jobRole}).`);
      navigate(`/applications/${id}`);
    } catch (error) {
      setServerError(extractApiErrorMessage(error, 'Failed to update application.'));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return <LoadingSpinner label="Loading application for editing..." />;
  }

  if (loadError) {
    return (
      <div className="card">
        <div className="card-body">
          <div className="alert alert-error" role="alert">
            {loadError}
          </div>
          <div style={{ marginTop: 16 }}>
            <Link to="/applications" className="btn btn-secondary">
              Back to Applications
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="form-page">
      <div className="page-header">
        <div>
          <Link to={`/applications/${id}`} className="back-link">
            &larr; Back to Details
          </Link>
          <h1 className="page-title">Edit Application</h1>
          <p className="page-subtitle">
            Update details for {application.companyName} &mdash; {application.jobRole}.
          </p>
        </div>
      </div>

      <div className="card">
        <div className="card-body">
          <ApplicationForm
            initialValues={application}
            onSubmit={handleUpdate}
            onCancel={() => navigate(`/applications/${id}`)}
            submitLabel="Save Changes"
            isSubmitting={isSubmitting}
            serverError={serverError}
          />
        </div>
      </div>
    </div>
  );
}
