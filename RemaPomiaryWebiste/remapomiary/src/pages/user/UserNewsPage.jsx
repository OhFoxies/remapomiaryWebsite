import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert } from '../../components/Alert'
import { Loader } from '../../components/Loader'
import { apiFetch } from '../../utils/api'
import { formatDate, getErrorMessage } from '../../utils/formatters'

export function UserNewsPage() {
	const [items, setItems] = useState([])
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')

	useEffect(() => {
		let active = true
		apiFetch('/news', { params: { limit: 100 }, auth: false })
			.then((data) => {
				if (active) setItems(Array.isArray(data) ? data : [])
			})
			.catch((err) => {
				if (active) setError(getErrorMessage(err))
			})
			.finally(() => {
				if (active) setLoading(false)
			})
		return () => {
			active = false
		}
	}, [])

	return (
		<div className="form-stack" style={{ gap: 18 }}>
			<div className="page-header" style={{ marginBottom: 0 }}>
				<h1>Aktualizacje aplikacji</h1>
			</div>

			<Alert variant="error">{error}</Alert>

			{loading ? (
				<Loader text="Ładowanie aktualizacji aplikacji..." />
			) : items.length === 0 ? (
				<div className="card">
					<p className="muted" style={{ margin: 0 }}>
						Brak opublikowanych aktualizacji aplikacji.
					</p>
				</div>
			) : (
				<div className="grid grid-2">
					{items.map((item) => (
						<article key={item.id} className="card form-stack" style={{ gap: 8 }}>
							<div className="muted" style={{ fontSize: '0.84rem' }}>
								{formatDate(item.published_at || item.created_at)}
							</div>
							<h2 style={{ fontSize: '1.15rem', margin: 0 }}>{item.title}</h2>
							<p className="muted" style={{ whiteSpace: 'pre-line', margin: 0 }}>
								{item.content.length > 220
									? `${item.content.slice(0, 220)}...`
									: item.content}
							</p>
							<div>
								<Link to={`/app/updates/${item.id}`} className="btn btn-sm btn-secondary">
									Czytaj całość
								</Link>
							</div>
						</article>
					))}
				</div>
			)}
		</div>
	)
}
