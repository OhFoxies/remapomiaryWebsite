/** Wyświetla wskaźnik ładowania danych. */
export function Loader({ text = 'Ładowanie danych...' }) {
	return (
		<div className="loader-wrap" role="status" aria-live="polite">
			<span className="spinner" aria-hidden="true" />
			<span>{text}</span>
		</div>
	)
}
