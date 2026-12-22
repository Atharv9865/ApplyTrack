import { Outlet } from 'react-router-dom';
import ThemeToggle from '../components/ThemeToggle';

export default function AuthLayout() {
  return (
    <div className="auth-shell">
      <ThemeToggle className="floating-theme-toggle" />
      <div className="auth-container">
        <div className="auth-brand">
          <div className="brand-mark brand-mark-lg" aria-hidden="true">
            A
          </div>
          <h1 className="auth-brand-title">ApplyTrack</h1>
          <p className="auth-brand-subtitle">
            Organize your job search, track stages, and stay interview-ready.
          </p>
        </div>

        <div className="card auth-card">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
