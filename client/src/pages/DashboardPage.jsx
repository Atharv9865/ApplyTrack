import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../hooks/useAuth';
import { extractApiErrorMessage } from '../services/api';
import { getApplicationStats } from '../services/applicationService';
import { APPLICATION_STATUSES, STATUS_COLORS } from '../utils/constants';
import { formatDisplayDate } from '../utils/formatDate';

const EMPTY_STATS = {
  total: 0,
  Applied: 0,
  Assessment: 0,
  Interview: 0,
  Selected: 0,
  Rejected: 0,
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(EMPTY_STATS);
  const [recentApplications, setRecentApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const data = await getApplicationStats();
      setStats(data.stats || EMPTY_STATS);
      setRecentApplications(data.recentApplications || []);
    } catch (error) {
      setErrorMessage(extractApiErrorMessage(error, 'Failed to load dashboard data.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (isLoading) {
    return <LoadingSpinner label="Loading dashboard metrics..." />;
  }

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome back, {user?.name}</h1>
          <p className="page-subtitle">
            Here is an overview of your job application pipeline.
          </p>
        </div>
        <Link to="/applications/new" className="btn btn-primary">
          + Add Application
        </Link>
      </div>

      {errorMessage && (
        <div className="alert alert-error error-with-action" role="alert">
          <span>{errorMessage}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={loadDashboard}>
            Retry
          </button>
        </div>
      )}

      <section className="stats-grid" aria-label="Application statistics">
        <StatCard
          label="Total Applications"
          value={stats.total}
          accentColor="var(--stat-total-dot)"
        />
        <StatCard
          label="Applied"
          value={stats.Applied}
          accentColor={STATUS_COLORS.Applied}
        />
        <StatCard
          label="Assessments"
          value={stats.Assessment}
          accentColor={STATUS_COLORS.Assessment}
        />
        <StatCard
          label="Interviews"
          value={stats.Interview}
          accentColor={STATUS_COLORS.Interview}
        />
        <StatCard
          label="Selected"
          value={stats.Selected}
          accentColor={STATUS_COLORS.Selected}
        />
        <StatCard
          label="Rejected"
          value={stats.Rejected}
          accentColor={STATUS_COLORS.Rejected}
        />
      </section>

      <div className="dashboard-panels">
        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Status Distribution</h2>
            <span className="text-muted text-sm">{stats.total} total</span>
          </div>
          <div className="card-body">
            {stats.total === 0 ? (
              <p className="text-muted">
                Add your first application to view your status distribution.
              </p>
            ) : (
              <div className="distribution-list">
                {APPLICATION_STATUSES.map((status) => {
                  const count = stats[status] || 0;
                  const percentage = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;

                  return (
                    <div key={status} className="distribution-item">
                      <div className="distribution-meta">
                        <span className="distribution-label">{status}</span>
                        <span className="distribution-count">
                          {count} ({percentage}%)
                        </span>
                      </div>
                      <div className="distribution-track">
                        <div
                          className="distribution-fill"
                          style={{
                            width: `${percentage}%`,
                            backgroundColor: STATUS_COLORS[status],
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Applications</h2>
            <Link to="/applications" className="text-link">
              View all
            </Link>
          </div>
          <div className="card-body">
            {recentApplications.length === 0 ? (
              <div className="empty-state compact-empty">
                <p className="empty-state-title">No applications yet</p>
                <p className="empty-state-text">
                  Track your first job or internship application to get started.
                </p>
                <Link to="/applications/new" className="btn btn-primary btn-sm">
                  Add Application
                </Link>
              </div>
            ) : (
              <ul className="recent-list">
                {recentApplications.map((app) => (
                  <li key={app._id} className="recent-item">
                    <Link to={`/applications/${app._id}`} className="recent-item-link">
                      <div>
                        <div className="recent-company">{app.companyName}</div>
                        <div className="recent-role">
                          {app.jobRole} &middot; {formatDisplayDate(app.applicationDate)}
                        </div>
                      </div>
                      <StatusBadge status={app.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
