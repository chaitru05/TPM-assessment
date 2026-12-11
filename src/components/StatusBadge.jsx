export default function StatusBadge({ children, tone = 'info' }) {
  return <span className={`status-badge status-${tone}`}>{children}</span>
}
