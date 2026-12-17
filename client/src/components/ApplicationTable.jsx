import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import { formatDisplayDate } from '../utils/formatDate';

export default function ApplicationTable({ applications, onDeleteClick }) {
  return (
    <div className="table-responsive">
      <table className="app-table">
        <thead>
          <tr>
            <th>Company &amp; Role</th>
            <th>Job Type</th>
            <th>Location</th>
            <th>Applied Date</th>
            <th>Status</th>
            <th className="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {applications.map((app) => (
            <tr key={app._id}>
              <td>
                <Link to={`/applications/${app._id}`} className="table-primary-link">
                  <div className="table-company">{app.companyName}</div>
                  <div className="table-role">{app.jobRole}</div>
                </Link>
              </td>
              <td>
                <span className="type-pill">{app.jobType}</span>
              </td>
              <td className="text-secondary">{app.location || '—'}</td>
              <td className="text-secondary">{formatDisplayDate(app.applicationDate)}</td>
              <td>
                <StatusBadge status={app.status} />
              </td>
              <td>
                <div className="table-actions">
                  <Link
                    to={`/applications/${app._id}`}
                    className="btn btn-ghost btn-sm"
                  >
                    View
                  </Link>
                  <Link
                    to={`/applications/${app._id}/edit`}
                    className="btn btn-secondary btn-sm"
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm action-delete-btn"
                    onClick={() => onDeleteClick(app)}
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
