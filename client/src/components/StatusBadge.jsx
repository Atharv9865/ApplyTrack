const STATUS_CLASS_MAP = {
  Applied: 'status-applied',
  Assessment: 'status-assessment',
  Interview: 'status-interview',
  Selected: 'status-selected',
  Rejected: 'status-rejected',
};

export default function StatusBadge({ status }) {
  const statusClass = STATUS_CLASS_MAP[status] || 'status-applied';
  return <span className={`status-badge ${statusClass}`}>{status}</span>;
}
