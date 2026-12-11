/** Renderuje etykietę statusu na podstawie mapy konfiguracji. */
export function StatusBadge({ status, metaMap }) {
	const meta = (metaMap && metaMap[status]) || {
		label: status || '—',
		variant: 'neutral',
	}
	return <span className={`badge badge-${meta.variant}`}>{meta.label}</span>
}
