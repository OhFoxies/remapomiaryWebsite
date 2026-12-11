/** Wyświetla komunikat informacyjny, błędu lub sukcesu. */
export function Alert({ variant = 'info', children, onClose }) {
	if (!children) return null
	return (
		<div className={`alert alert-${variant}`} role="alert">
			<div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' }}>
				<div>{children}</div>
				{onClose ? (
					<button
						type="button"
						className="btn btn-sm btn-secondary"
						onClick={onClose}
						aria-label="Zamknij komunikat"
					>
						✕
					</button>
				) : null}
			</div>
		</div>
	)
}
