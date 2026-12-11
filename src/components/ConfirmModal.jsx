/** Okno modalne wymagające potwierdzenia operacji przez użytkownika. */
export function ConfirmModal({
	open,
	title,
	targetLabel,
	consequence,
	confirmText = 'Potwierdź',
	confirmVariant = 'danger',
	loading = false,
	onConfirm,
	onCancel,
	children,
}) {
	if (!open) return null

	return (
		<div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="confirm-modal-title">
			<div className="modal-panel fade-in">
				<h3 id="confirm-modal-title">{title}</h3>
				{targetLabel ? (
					<p style={{ marginTop: 8 }}>
						<strong>Obiekt operacji:</strong> {targetLabel}
					</p>
				) : null}
				{consequence ? (
					<p className="muted" style={{ fontSize: '0.94rem' }}>
						{consequence}
					</p>
				) : null}
				{children}
				<div className="modal-actions">
					<button
						type="button"
						className="btn btn-secondary"
						onClick={onCancel}
						disabled={loading}
					>
						Anuluj
					</button>
					<button
						type="button"
						className={`btn btn-${confirmVariant}`}
						onClick={onConfirm}
						disabled={loading}
					>
						{loading ? 'Wykonywanie...' : confirmText}
					</button>
				</div>
			</div>
		</div>
	)
}
