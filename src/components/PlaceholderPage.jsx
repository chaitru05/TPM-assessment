import EmptyState from './EmptyState'
import StatusBadge from './StatusBadge'

export default function PlaceholderPage({ title, description, phase }) {
  return <><div className="page-heading"><div><p className="eyebrow">CARETRACK WORKSPACE</p><h1>{title}</h1><p>{description}</p></div><StatusBadge tone="neutral">Layout preview</StatusBadge></div><section className="panel"><EmptyState title="This workspace is coming next" description={`The layout is ready. ${phase} will introduce this module's functionality.`} /></section></>
}
