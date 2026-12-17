export default function StatCard({ label, value, accentColor, subtitle }) {
  return (
    <div className="card stat-card">
      <div className="stat-card-header">
        <span className="stat-card-label">{label}</span>
        {accentColor && (
          <span
            className="stat-card-dot"
            style={{ backgroundColor: accentColor }}
            aria-hidden="true"
          />
        )}
      </div>
      <div className="stat-card-value">{value}</div>
      {subtitle && <p className="stat-card-subtitle">{subtitle}</p>}
    </div>
  );
}
