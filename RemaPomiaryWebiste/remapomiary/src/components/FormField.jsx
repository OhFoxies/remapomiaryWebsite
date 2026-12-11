/** Opakowuje pole formularza etykietą, błędem i podpowiedzią. */
export function FormField({ label, htmlFor, hint, error, children }) {
	return (
		<div className="form-field">
			{label ? (
				<label className="form-label" htmlFor={htmlFor}>
					{label}
				</label>
			) : null}
			{children}
			{hint && !error ? <span className="form-hint">{hint}</span> : null}
			{error ? <span className="form-error">{error}</span> : null}
		</div>

	)
}
