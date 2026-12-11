import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert } from '../components/Alert'
import { Loader } from '../components/Loader'
import { apiFetch } from '../utils/api'
import { formatDate, getErrorMessage } from '../utils/formatters'

export function NewsListPage() {
	const [items, setItems] = useState([])
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')

	useEffect(() => {
		let active = true
		apiFetch('/news', { method: 'GET', params: { limit: 100 }, auth: false })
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
		<section className="section">
			<div className="container">
				<div className="page-header">
					<div>
						<h1>Aktualizacje aplikacji</h1>
						<p className="muted" style={{ margin: 0 }}>
							Lista opublikowanych aktualizacji i nowości w aplikacji mobilnej RemaPomiary.
						</p>
					</div>
					<Link to="/" className="btn btn-secondary">
						← Powrót na stronę główną
					</Link>
				</div>

				<Alert variant="error">{error}</Alert>

				{loading ? (
					<Loader text="Pobieranie aktualizacji aplikacji..." />
				) : items.length === 0 ? (
					<div className="card">
						<p className="muted" style={{ margin: 0 }}>
							Brak opublikowanych aktualizacji aplikacji.
						</p>
					</div>
				) : (
					<div className="grid grid-2">
						{items.map((item) => (
							<article
								key={item.id}
								className="card"
								style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 12 }}
							>
								<div>
									<div className="muted" style={{ fontSize: '0.85rem', marginBottom: 6 }}>
										Data: {formatDate(item.published_at || item.created_at)}
									</div>
									<h3>{item.title}</h3>
									<p className="muted" style={{ whiteSpace: 'pre-line', margin: 0 }}>
										{item.content.length > 260
											? `${item.content.slice(0, 260)}...`
											: item.content}
									</p>
								</div>
								<div>
									<Link to={`/news/${item.id}`} className="btn btn-sm btn-primary">
										Otwórz opis aktualizacji
									</Link>
								</div>
							</article>
						))}
					</div>
				)}
			</div>
		</section>
	)
}
