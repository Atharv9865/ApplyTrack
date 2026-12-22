import { Link } from 'react-router-dom';
import ThemeToggle from '../components/ThemeToggle';
import { useAuth } from '../hooks/useAuth';

export default function NotFoundPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="not-found-page">
      <ThemeToggle className="floating-theme-toggle" />
      <div className="card not-found-card">
        <span className="not-found-code">404</span>
        <h1 className="page-title">Page not found</h1>
        <p className="page-subtitle">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link
          to={isAuthenticated ? '/dashboard' : '/login'}
          className="btn btn-primary"
        >
          {isAuthenticated ? 'Back to Dashboard' : 'Go to Login'}
        </Link>
      </div>
    </div>
  );
}
