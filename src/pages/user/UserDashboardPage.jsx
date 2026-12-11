import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert } from '../../components/Alert'
import { Loader } from '../../components/Loader'
import { StatusBadge } from '../../components/StatusBadge'
import { useAuth } from '../../hooks/useAuth'
import { apiFetch } from '../../utils/api'
import {
	formatDate,
	formatPrice,
	getErrorMessage,
	LICENSE_STATUS_META,
	ORDER_STATUS_META,
	TICKET_STATUS_META,
} from '../../utils/formatters'

export function UserDashboardPage() {
	const { user } = useAuth()
	const [licenses, setLicenses] = useState([])
	const [orders, setOrders] = useState([])
	const [tickets, setTickets] = useState([])
	const [news, setNews] = useState([])
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')

	useEffect(() => {
		let active = true

		Promise.all([
			apiFetch('/licenses', { params: { limit: 100 } }),
			apiFetch('/orders', { params: { limit: 5 } }),
			apiFetch('/tickets', { params: { limit: 5 } }),
			apiFetch('/news', { params: { limit: 4 }, auth: false }),
		])
			.then(([licData, ordData, tckData, newsData]) => {
				if (!active) return
				setLicenses(Array.isArray(licData) ? licData : [])
				setOrders(Array.isArray(ordData) ? ordData : [])
				setTickets(Array.isArray(tckData) ? tckData : [])
				setNews(Array.isArray(newsData) ? newsData : [])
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

	if (loading) {
		return <Loader text="Ładowanie podsumowania konta..." />
	}

	const activeLicenses = licenses.filter((l) => l.computed_status === 'occupied')
	const upcomingExpiries = licenses
		.filter((l) => l.computed_status === 'occupied' || l.computed_status === 'needs_refresh')
		.slice(0, 3)

	return (
		<div className="form-stack" style={{ gap: 22 }}>
			<div className="page-header" style={{ marginBottom: 0 }}>
				<div>
					<h1>Witaj, {user?.login}</h1>
					<p className="muted" style={{ margin: 0 }}>
						{user?.company?.company_name} (NIP: {user?.company?.nip})
					</p>
				</div>
				<Link to="/app/shop" className="btn btn-primary">
					Kup nowe licencje
				</Link>
			</div>

			<Alert variant="error">{error}</Alert>

			<div className="grid grid-4">
				<div className="card stat-card">
					<span className="stat-label">Wszystkie licencje</span>
					<span className="stat-value">{licenses.length}</span>
				</div>
				<div className="card stat-card">
					<span className="stat-label">Aktywne licencje</span>
					<span className="stat-value">{activeLicenses.length}</span>
				</div>
				<div className="card stat-card">
					<span className="stat-label">Ostatnie zamówienia</span>
					<span className="stat-value">{orders.length}</span>
				</div>
				<div className="card stat-card">
					<span className="stat-label">Otwarte zgłoszenia</span>
					<span className="stat-value">
						{tickets.filter((t) => t.status !== 'closed').length}
					</span>
				</div>
			</div>

			<div className="grid grid-2">
				<section className="card">
					<div className="page-header" style={{ marginBottom: 12 }}>
						<h2 style={{ fontSize: '1.15rem', margin: 0 }}>Najbliższe terminy ważności licencji</h2>
						<Link to="/app/licenses" className="btn btn-sm btn-secondary">
							Wszystkie
						</Link>
					</div>
					{upcomingExpiries.length === 0 ? (
						<p className="muted" style={{ margin: 0 }}>
							Brak aktywnych lub oczekujących licencji.
						</p>
					) : (
						<div className="form-stack" style={{ gap: 10 }}>
							{upcomingExpiries.map((lic) => (
								<div
									key={lic.id}
									style={{
										display: 'flex',
										justifyContent: 'space-between',
										alignItems: 'center',
										gap: 8,
										paddingBottom: 8,
										borderBottom: '1px solid var(--border)',
									}}
								>
									<div>
										<Link to={`/app/licenses/${lic.id}`}>
											<code>{lic.license_code}</code>
										</Link>
										<div className="muted" style={{ fontSize: '0.84rem' }}>
											Wygasa: {formatDate(lic.expiry_date)}
										</div>
									</div>
									<StatusBadge status={lic.computed_status} metaMap={LICENSE_STATUS_META} />
								</div>
							))}
						</div>
					)}
				</section>

				<section className="card">
					<div className="page-header" style={{ marginBottom: 12 }}>
						<h2 style={{ fontSize: '1.15rem', margin: 0 }}>Ostatnie zamówienia</h2>
						<Link to="/app/orders" className="btn btn-sm btn-secondary">
							Wszystkie
						</Link>
					</div>
					{orders.length === 0 ? (
						<p className="muted" style={{ margin: 0 }}>
							Nie złożyłeś jeszcze żadnych zamówień.
						</p>
					) : (
						<div className="form-stack" style={{ gap: 10 }}>
							{orders.map((order) => (
								<div
									key={order.id}
									style={{
										display: 'flex',
										justifyContent: 'space-between',
										alignItems: 'center',
										gap: 8,
										paddingBottom: 8,
										borderBottom: '1px solid var(--border)',
									}}
								>
									<div>
										<Link to={`/app/orders/${order.id}`}>
											<strong>Zamówienie #{order.id}</strong>
										</Link>
										<div className="muted" style={{ fontSize: '0.84rem' }}>
											{formatDate(order.date)} • {formatPrice(order.order_total)}
										</div>
									</div>
									<StatusBadge status={order.status} metaMap={ORDER_STATUS_META} />
								</div>
							))}
						</div>
					)}
				</section>

				<section className="card">
					<div className="page-header" style={{ marginBottom: 12 }}>
						<h2 style={{ fontSize: '1.15rem', margin: 0 }}>Ostatnie zgłoszenia</h2>
						<Link to="/app/tickets" className="btn btn-sm btn-secondary">
							Zgłoszenia
						</Link>
					</div>
					{tickets.length === 0 ? (
						<p className="muted" style={{ margin: 0 }}>
							Brak zgłoszeń pomocy technicznej.
						</p>
					) : (
						<div className="form-stack" style={{ gap: 10 }}>
							{tickets.map((t) => (
								<div
									key={t.id}
									style={{
										display: 'flex',
										justifyContent: 'space-between',
										alignItems: 'center',
										gap: 8,
										paddingBottom: 8,
										borderBottom: '1px solid var(--border)',
									}}
								>
									<div>
										<Link to={`/app/tickets/${t.id}`}>
											<strong>{t.ticket_number}</strong> — {t.subject}
										</Link>
										<div className="muted" style={{ fontSize: '0.84rem' }}>
											Aktualizacja: {formatDate(t.updated_at)}
										</div>
									</div>
									<StatusBadge status={t.status} metaMap={TICKET_STATUS_META} />
								</div>
							))}
						</div>
					)}
				</section>

				<section className="card">
					<div className="page-header" style={{ marginBottom: 12 }}>
						<h2 style={{ fontSize: '1.15rem', margin: 0 }}>Najnowsze aktualności</h2>
						<Link to="/app/news" className="btn btn-sm btn-secondary">
							Wszystkie
						</Link>
					</div>
					{news.length === 0 ? (
						<p className="muted" style={{ margin: 0 }}>
							Brak opublikowanych aktualności.
						</p>
					) : (
						<div className="form-stack" style={{ gap: 10 }}>
							{news.map((n) => (
								<div
									key={n.id}
									style={{
										paddingBottom: 8,
										borderBottom: '1px solid var(--border)',
									}}
								>
									<div className="muted" style={{ fontSize: '0.82rem' }}>
										{formatDate(n.published_at || n.created_at)}
									</div>
									<Link to={`/app/news/${n.id}`}>
										<strong>{n.title}</strong>
									</Link>
								</div>
							))}
						</div>
					)}
				</section>
			</div>
		</div>
	)
}
