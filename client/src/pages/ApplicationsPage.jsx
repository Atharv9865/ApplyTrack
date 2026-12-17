import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ApplicationTable from '../components/ApplicationTable';
import ConfirmDialog from '../components/ConfirmDialog';
import LoadingSpinner from '../components/LoadingSpinner';
import { useDebounce } from '../hooks/useDebounce';
import { useToast } from '../hooks/useToast';
import { extractApiErrorMessage } from '../services/api';
import {
  deleteApplication,
  getApplications,
} from '../services/applicationService';
import {
  APPLICATION_STATUSES,
  JOB_TYPES,
  SORT_OPTIONS,
} from '../utils/constants';

export default function ApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [jobTypeFilter, setJobTypeFilter] = useState('All');
  const [sortOrder, setSortOrder] = useState('newest');

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const debouncedSearch = useDebounce(searchInput, 300);
  const { showSuccess, showError } = useToast();

  const hasActiveFilters =
    Boolean(searchInput.trim()) ||
    statusFilter !== 'All' ||
    jobTypeFilter !== 'All' ||
    sortOrder !== 'newest';

  const fetchApplications = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const results = await getApplications({
        search: debouncedSearch,
        status: statusFilter,
        jobType: jobTypeFilter,
        sort: sortOrder,
      });
      setApplications(results);
    } catch (error) {
      setErrorMessage(extractApiErrorMessage(error, 'Failed to fetch applications.'));
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, statusFilter, jobTypeFilter, sortOrder]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  function handleResetFilters() {
    setSearchInput('');
    setStatusFilter('All');
    setJobTypeFilter('All');
    setSortOrder('newest');
  }

  async function handleConfirmDelete() {
    if (!deleteTarget || isDeleting) return;

    setIsDeleting(true);
    try {
      await deleteApplication(deleteTarget._id);
      setApplications((prev) => prev.filter((item) => item._id !== deleteTarget._id));
      showSuccess(`Deleted ${deleteTarget.companyName} (${deleteTarget.jobRole}).`);
      setDeleteTarget(null);
    } catch (error) {
      showError(extractApiErrorMessage(error, 'Failed to delete application.'));
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="applications-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Job Applications</h1>
          <p className="page-subtitle">
            Search, filter, update, and manage all your submitted applications.
          </p>
        </div>
        <Link to="/applications/new" className="btn btn-primary">
          + Add Application
        </Link>
      </div>

      <section className="card filter-bar-card" aria-label="Search and filter applications">
        <div className="filter-grid">
          <div className="form-group filter-search">
            <label htmlFor="search-applications" className="form-label">
              Search
            </label>
            <input
              id="search-applications"
              type="search"
              className="form-control"
              placeholder="Search by company or job role..."
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="filter-status" className="form-label">
              Status
            </label>
            <select
              id="filter-status"
              className="form-control"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="All">All Statuses</option>
              {APPLICATION_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="filter-jobType" className="form-label">
              Job Type
            </label>
            <select
              id="filter-jobType"
              className="form-control"
              value={jobTypeFilter}
              onChange={(event) => setJobTypeFilter(event.target.value)}
            >
              <option value="All">All Types</option>
              {JOB_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="sort-applications" className="form-label">
              Sort by Date
            </label>
            <select
              id="sort-applications"
              className="form-control"
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value)}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="filter-actions-row">
            <span className="text-muted text-sm">
              Showing {applications.length} matching record(s)
            </span>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={handleResetFilters}
            >
              Reset filters
            </button>
          </div>
        )}
      </section>

      {errorMessage && (
        <div className="alert alert-error error-with-action" role="alert">
          <span>{errorMessage}</span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={fetchApplications}
          >
            Retry
          </button>
        </div>
      )}

      <section className="card">
        {isLoading ? (
          <div className="card-body">
            <LoadingSpinner label="Loading applications..." />
          </div>
        ) : applications.length === 0 ? (
          <div className="empty-state">
            <h2 className="empty-state-title">
              {hasActiveFilters
                ? 'No matching applications found'
                : 'No job applications yet'}
            </h2>
            <p className="empty-state-text">
              {hasActiveFilters
                ? 'Try clearing or adjusting your search terms and filters.'
                : 'Start tracking your job hunt by adding your first application.'}
            </p>
            {hasActiveFilters ? (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleResetFilters}
              >
                Clear Filters
              </button>
            ) : (
              <Link to="/applications/new" className="btn btn-primary">
                + Add First Application
              </Link>
            )}
          </div>
        ) : (
          <ApplicationTable
            applications={applications}
            onDeleteClick={(app) => setDeleteTarget(app)}
          />
        )}
      </section>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Application"
        message={
          deleteTarget
            ? `Are you sure you want to delete your ${deleteTarget.jobRole} application at ${deleteTarget.companyName}? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Application"
        isProcessing={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => !isDeleting && setDeleteTarget(null)}
      />
    </div>
  );
}
