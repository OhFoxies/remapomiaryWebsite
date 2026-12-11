import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Alert } from '../components/Alert'
import { Loader } from '../components/Loader'
import { apiFetch } from '../utils/api'
import { formatDateTime, getErrorMessage } from '../utils/formatters'

export function NewsDetailPage() {
	const { id } = useParams()
	const [item, setItem] = useState(null)
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')

	useEffect(() => {
		let active = true
		apiFetch(`/news/${id}`, { method: 'GET', auth: false })
			.then((data) => {
				if (active) setItem(data)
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
	}, [id])

	return (
		<section className="section">
			<div className="container" style={{ maxWidth: 820 }}>
				<div style={{ marginBottom: 16 }}>
					<Link to="/news" className="btn btn-sm btn-secondary">
						← Wszystkie aktualizacje aplikacji
					</Link>
				</div>

				<Alert variant="error">{error}</Alert>

				{loading ? (
					<Loader text="Ładowanie wpisu..." />
				) : item ? (
					<article className="card">
						<div className="muted" style={{ fontSize: '0.88rem', marginBottom: 8 }}>
							Opublikowano: {formatDateTime(item.published_at || item.created_at)}
						</div>
						<h1 style={{ fontSize: '1.85rem', marginBottom: 16 }}>{item.title}</h1>
						<div style={{ whiteSpace: 'pre-line', lineHeight: 1.7 }}>{item.content}</div>
					</article>
				) : null}
			</div>
		</section>
	)
}
