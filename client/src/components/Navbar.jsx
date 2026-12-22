import { Link, useLocation } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';
import { useAuth } from '../hooks/useAuth';

function resolvePageHeading(pathname) {
  if (pathname === '/dashboard') return 'Dashboard';
  if (pathname === '/applications') return 'Applications';
  if (pathname === '/applications/new') return 'Add Application';
  if (pathname.endsWith('/edit')) return 'Edit Application';
  if (pathname.startsWith('/applications/')) return 'Application Details';
  return 'ApplyTrack';
}

export default function Navbar({ onMenuClick }) {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const heading = resolvePageHeading(pathname);

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="menu-toggle-btn"
          onClick={onMenuClick}
          aria-label="Toggle navigation menu"
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
        <span className="navbar-title">{heading}</span>
      </div>

      <div className="navbar-right">
        <ThemeToggle />
        <Link to="/applications/new" className="btn btn-primary btn-sm navbar-add-btn">
          + Add Application
        </Link>
        <span className="navbar-user-chip">{user?.name}</span>
      </div>
    </header>
  );
}
