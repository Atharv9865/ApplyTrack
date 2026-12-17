import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ConfirmDialog from '../components/ConfirmDialog';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';
import { useToast } from '../hooks/useToast';
import { extractApiErrorMessage } from '../services/api';
import {
  deleteApplication,
  getApplicationById,
} from '../services/applicationService';
import { formatDisplayDate } from '../utils/formatDate';

export default function ApplicationDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();

  const [application, setApplication] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function fetchDetails() {
      setIsLoading(true);
      setErrorMessage('');
      try {
        const data = await getApplicationById(id);
        if (isMounted) {
          setApplication(data);
        }
      } catch (error) {
        if (isMounted) {
          setErrorMessage(extractApiErrorMessage(error, 'Application not found.'));
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    fetchDetails();

    return () => {
      isMounted = false;
    };
  }, [id]);

  async function handleDelete() {
    if (isDeleting) return;
    setIsDeleting(true);

    try {
      await deleteApplication(id);
      showSuccess(`Deleted ${application.companyName} application.`);
      navigate('/applications', { replace: true });
    } catch (error) {
      showError(extractApiErrorMessage(error, 'Failed to delete application.'));
      setIsDeleting(false);
    }
  }

  if (isLoading) {
    return <LoadingSpinner label="Loading application details..." />;
  }

  if (errorMessage) {
    return (
      <div className="card">
        <div className="card-body">
          <div className="alert alert-error" role="alert">
            {errorMessage}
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
    <div className="details-page">
      <div className="page-header">
        <div>
          <Link to="/applications" className="back-link">
            &larr; Back to Applications
          </Link>
          <div className="details-title-row">
            <h1 className="page-title">{application.companyName}</h1>
            <StatusBadge status={application.status} />
          </div>
          <p className="page-subtitle">{application.jobRole}</p>
        </div>

        <div className="details-actions">
          <Link to={`/applications/${id}/edit`} className="btn btn-secondary">
            Edit Application
          </Link>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => setIsConfirmOpen(true)}
          >
            Delete
          </button>
        </div>
      </div>

      <div className="card">
        <div className="card-body">
          <dl className="details-grid">
            <div className="details-item">
              <dt>Job Type</dt>
              <dd>{application.jobType}</dd>
            </div>
            <div className="details-item">
              <dt>Location</dt>
              <dd>{application.location || 'Not specified'}</dd>
            </div>
            <div className="details-item">
              <dt>Salary / Package</dt>
              <dd>{application.salary || 'Not specified'}</dd>
            </div>
            <div className="details-item">
              <dt>Application Date</dt>
              <dd>{formatDisplayDate(application.applicationDate)}</dd>
            </div>
            <div className="details-item">
              <dt>Job / Company URL</dt>
              <dd>
                {application.jobUrl ? (
                  <a
                    href={application.jobUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-link"
                  >
                    {application.jobUrl}
                  </a>
                ) : (
                  'Not provided'
                )}
              </dd>
            </div>
            <div className="details-item">
              <dt>Last Updated</dt>
              <dd>{formatDisplayDate(application.updatedAt)}</dd>
            </div>
          </dl>

          <div className="details-description">
            <h2>Job Description &amp; Notes</h2>
            <p>
              {application.description
                ? application.description
                : 'No additional notes recorded for this application.'}
            </p>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={isConfirmOpen}
        title="Delete Application"
        message={`Are you sure you want to delete your ${application.jobRole} application at ${application.companyName}?`}
        confirmLabel="Delete Application"
        isProcessing={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => !isDeleting && setIsConfirmOpen(false)}
      />
    </div>
  );
}
