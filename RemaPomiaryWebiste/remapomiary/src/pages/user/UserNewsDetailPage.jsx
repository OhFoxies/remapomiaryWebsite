import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Alert } from '../../components/Alert'
import { Loader } from '../../components/Loader'
import { apiFetch } from '../../utils/api'
import { formatDateTime, getErrorMessage } from '../../utils/formatters'

export function UserNewsDetailPage() {
	const { id } = useParams()
	const [item, setItem] = useState(null)
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')

	useEffect(() => {
		let active = true
		apiFetch(`/news/${id}`, { auth: false })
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

	if (loading) return <Loader text="Ładowanie wpisu..." />

	return (
		<div className="form-stack" style={{ gap: 16, maxWidth: 820 }}>
			<div>
				<Link to="/app/updates" className="btn btn-sm btn-secondary">
					← Wszystkie aktualizacje aplikacji
				</Link>
			</div>
			<Alert variant="error">{error}</Alert>
			{item ? (
				<article className="card">
					<div className="muted" style={{ fontSize: '0.86rem', marginBottom: 8 }}>
						Opublikowano: {formatDateTime(item.published_at || item.created_at)}
					</div>
					<h1 style={{ fontSize: '1.65rem', marginBottom: 14 }}>{item.title}</h1>
					<div style={{ whiteSpace: 'pre-line', lineHeight: 1.7 }}>{item.content}</div>
				</article>
			) : null}
		</div>
	)
}
