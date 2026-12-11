import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert } from '../../components/Alert'
import { Loader } from '../../components/Loader'
import { StatusBadge } from '../../components/StatusBadge'
import { apiFetch } from '../../utils/api'
import {
	formatDate,
	formatPrice,
	getErrorMessage,
	ORDER_STATUS_META,
	TICKET_STATUS_META,
} from '../../utils/formatters'

export function AdminDashboardPage() {
	const [data, setData] = useState(null)
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')

	useEffect(() => {
		let active = true

		Promise.all([
			apiFetch('/admin/users', { params: { limit: 500 } }),
			apiFetch('/admin/companies', { params: { limit: 500 } }),
			apiFetch('/admin/licenses', { params: { limit: 200 } }),
			apiFetch('/admin/orders', { params: { limit: 200 } }),
			apiFetch('/admin/tickets', { params: { limit: 200 } }),
			apiFetch('/news', { params: { limit: 5 }, auth: false }),
		])
			.then(([users, companies, licenses, orders, tickets, news]) => {
				if (!active) return
				setData({ users, companies, licenses, orders, tickets, news })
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

	if (loading) return <Loader text="Ładowanie statystyk administratora..." />

	const users = data?.users || []
	const companies = data?.companies || []
	const licenses = data?.licenses || []
	const orders = data?.orders || []
	const tickets = data?.tickets || []
	const news = data?.news || []

	const occupiedLicenses = licenses.filter((l) => l.computed_status === 'occupied').length
	const freeOrRefreshLicenses = licenses.filter(
		(l) => l.computed_status === 'free' || l.computed_status === 'needs_refresh',
	).length
	const pendingOrders = orders.filter((o) => o.status === 'pending').length
	const awaitingOrders = orders.filter(
		(o) => o.status === 'pending' || o.status === 'approved',
	).length
	const openTickets = tickets.filter((t) => t.status !== 'closed').length

	const recentUsers = [...users]
		.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
		.slice(0, 5)

	return (
		<div className="form-stack" style={{ gap: 22 }}>
			<div className="page-header" style={{ marginBottom: 0 }}>
				<h1>Dashboard administratora</h1>
				<div className="row-actions">
					<Link to="/admin/orders" className="btn btn-primary btn-sm">
						Obsłuż zamówienia ({awaitingOrders})
					</Link>
					<Link to="/admin/tickets" className="btn btn-secondary btn-sm">
						Otwarte zgłoszenia ({openTickets})
					</Link>
				</div>
			</div>

			<Alert variant="error">{error}</Alert>

			<div className="grid grid-4">
				<div className="card stat-card">
					<span className="stat-label">Zarejestrowani użytkownicy</span>
					<span className="stat-value">{users.length}</span>
				</div>
				<div className="card stat-card">
					<span className="stat-label">Firmy</span>
					<span className="stat-value">{companies.length}</span>
				</div>
				<div className="card stat-card">
					<span className="stat-label">Licencje zajęte (na tabletach)</span>
					<span className="stat-value">{occupiedLicenses}</span>
				</div>
				<div className="card stat-card">
					<span className="stat-label">Wolne / do odświeżenia</span>
					<span className="stat-value">{freeOrRefreshLicenses}</span>
				</div>
				<div className="card stat-card">
					<span className="stat-label">Oczekujące na płatność</span>
					<span className="stat-value">{pendingOrders}</span>
				</div>
				<div className="card stat-card">
					<span className="stat-label">Zamówienia do obsługi</span>
					<span className="stat-value">{awaitingOrders}</span>
				</div>
				<div className="card stat-card">
					<span className="stat-label">Otwarte zgłoszenia</span>
					<span className="stat-value">{openTickets}</span>
				</div>
				<div className="card stat-card">
					<span className="stat-label">Aktualizacje aplikacji</span>
					<span className="stat-value">{news.length}</span>
				</div>
			</div>

			<div className="grid grid-2">
				<section className="card">
					<div className="page-header" style={{ marginBottom: 12 }}>
						<h2 style={{ fontSize: '1.15rem', margin: 0 }}>Ostatni użytkownicy</h2>
						<Link to="/admin/users" className="btn btn-sm btn-secondary">
							Wszyscy
						</Link>
					</div>
					{recentUsers.length === 0 ? (
						<p className="muted">Brak użytkowników.</p>
					) : (
						<div className="form-stack" style={{ gap: 8 }}>
							{recentUsers.map((u) => (
								<div key={u.id} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: 8 }}>
									<div>
										<Link to={`/admin/users/${u.id}`}><strong>{u.login}</strong></Link>
										<div className="muted" style={{ fontSize: '0.84rem' }}>{u.email} • {u.company?.company_name}</div>
									</div>
									<span className="muted" style={{ fontSize: '0.84rem' }}>{formatDate(u.created_at)}</span>
								</div>
							))}
						</div>
					)}
				</section>

				<section className="card">
					<div className="page-header" style={{ marginBottom: 12 }}>
						<h2 style={{ fontSize: '1.15rem', margin: 0 }}>Ostatnie zamówienia</h2>
						<Link to="/admin/orders" className="btn btn-sm btn-secondary">
							Wszystkie
						</Link>
					</div>
					{orders.length === 0 ? (
						<p className="muted">Brak zamówień.</p>
					) : (
						<div className="form-stack" style={{ gap: 8 }}>
							{orders.slice(0, 5).map((o) => (
								<div key={o.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: 8 }}>
									<div>
										<Link to={`/admin/orders/${o.id}`}><strong>Zamówienie #{o.id}</strong></Link>
										<div className="muted" style={{ fontSize: '0.84rem' }}>{formatDate(o.date)} • {formatPrice(o.order_total)}</div>
									</div>
									<StatusBadge status={o.status} metaMap={ORDER_STATUS_META} />
								</div>
							))}
						</div>
					)}
				</section>

				<section className="card">
					<div className="page-header" style={{ marginBottom: 12 }}>
						<h2 style={{ fontSize: '1.15rem', margin: 0 }}>Ostatnie zgłoszenia</h2>
						<Link to="/admin/tickets" className="btn btn-sm btn-secondary">
							Wszystkie
						</Link>
					</div>
					{tickets.length === 0 ? (
						<p className="muted">Brak zgłoszeń.</p>
					) : (
						<div className="form-stack" style={{ gap: 8 }}>
							{tickets.slice(0, 5).map((t) => (
								<div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: 8 }}>
									<div>
										<Link to={`/admin/tickets/${t.id}`}><strong>{t.ticket_number}</strong> — {t.subject}</Link>
										<div className="muted" style={{ fontSize: '0.84rem' }}>{formatDate(t.updated_at)}</div>
									</div>
									<StatusBadge status={t.status} metaMap={TICKET_STATUS_META} />
								</div>
							))}
						</div>
					)}
				</section>

				<section className="card">
					<div className="page-header" style={{ marginBottom: 12 }}>
						<h2 style={{ fontSize: '1.15rem', margin: 0 }}>Najnowsze aktualizacje aplikacji</h2>
						<Link to="/admin/news" className="btn btn-sm btn-secondary">
							Zarządzaj
						</Link>
					</div>
					{news.length === 0 ? (
						<p className="muted">Brak opublikowanych aktualizacji aplikacji.</p>
					) : (
						<div className="form-stack" style={{ gap: 8 }}>
							{news.map((n) => (
								<div key={n.id} style={{ borderBottom: '1px solid var(--border)', paddingBottom: 8 }}>
									<div className="muted" style={{ fontSize: '0.82rem' }}>{formatDate(n.published_at || n.created_at)}</div>
									<strong>{n.title}</strong>
								</div>
							))}
						</div>
					)}
				</section>
			</div>
		</div>
	)
}
