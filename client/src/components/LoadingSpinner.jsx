export default function LoadingSpinner({ fullPage = false, label = 'Loading...' }) {
  if (fullPage) {
    return (
      <div className="spinner-page" role="status" aria-live="polite">
        <div className="spinner" aria-hidden="true" />
        <p className="spinner-label">{label}</p>
      </div>
    );
  }

  return (
    <div className="spinner-inline" role="status" aria-live="polite">
      <div className="spinner spinner-sm" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
