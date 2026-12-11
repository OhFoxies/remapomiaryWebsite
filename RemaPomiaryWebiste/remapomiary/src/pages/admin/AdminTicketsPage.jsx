import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert } from '../../components/Alert'
import { Loader } from '../../components/Loader'
import { StatusBadge } from '../../components/StatusBadge'
import { apiFetch } from '../../utils/api'
import {
	formatDateTime,
	getErrorMessage,
	TICKET_PRIORITY_META,
	TICKET_STATUS_META,
} from '../../utils/formatters'

export function AdminTicketsPage() {
	const [tickets, setTickets] = useState([])
	const [statusFilter, setStatusFilter] = useState('')
	const [priorityFilter, setPriorityFilter] = useState('')
	const [searchText, setSearchText] = useState('')
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')

	useEffect(() => {
		let active = true
		const params = { limit: 200 }
		if (statusFilter) params.status = statusFilter
		if (priorityFilter) params.priority = priorityFilter
		apiFetch('/admin/tickets', { params })
			.then((data) => {
				if (active) setTickets(Array.isArray(data) ? data : [])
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
	}, [statusFilter, priorityFilter])

	const filtered = tickets.filter((t) => {
		if (!searchText.trim()) return true
		const q = searchText.trim().toLowerCase()
		return (
			t.ticket_number.toLowerCase().includes(q) ||
			t.subject.toLowerCase().includes(q) ||
			String(t.user_id).includes(q)
		)
	})

	return (
		<div className="form-stack" style={{ gap: 18 }}>
			<div className="page-header" style={{ marginBottom: 0 }}>
				<h1>Zgłoszenia pomocy technicznej</h1>
			</div>

			<div className="toolbar">
				<input
					type="search"
					className="form-input"
					style={{ maxWidth: 280 }}
					value={searchText}
					onChange={(e) => setSearchText(e.target.value)}
					placeholder="Szukaj po numerze, temacie lub ID usera..."
				/>
				<select
					className="form-select"
					style={{ width: 'auto' }}
					value={statusFilter}
					onChange={(e) => setStatusFilter(e.target.value)}
				>
					<option value="">Wszystkie statusy</option>
					<option value="open">Otwarte</option>
					<option value="in_progress">W trakcie</option>
					<option value="waiting_for_user">Oczekuje na użytkownika</option>
					<option value="closed">Zamknięte</option>
				</select>
				<select
					className="form-select"
					style={{ width: 'auto' }}
					value={priorityFilter}
					onChange={(e) => setPriorityFilter(e.target.value)}
				>
					<option value="">Wszystkie priorytety</option>
					<option value="low">Niski</option>
					<option value="normal">Normalny</option>
					<option value="high">Wysoki</option>
					<option value="urgent">Pilny</option>
				</select>
			</div>

			<Alert variant="error">{error}</Alert>

			{loading ? (
				<Loader text="Ładowanie zgłoszeń..." />
			) : filtered.length === 0 ? (
				<div className="card">
					<p className="muted" style={{ margin: 0 }}>Brak zgłoszeń.</p>
				</div>
			) : (
				<div className="table-wrap">
					<table className="data-table">
						<thead>
							<tr>
								<th>Numer</th>
								<th>Użytkownik</th>
								<th>Temat</th>
								<th>Priorytet</th>
								<th>Status</th>
								<th>Aktualizacja</th>
								<th>Akcje</th>
							</tr>
						</thead>
						<tbody>
							{filtered.map((t) => (
								<tr key={t.id}>
									<td><strong>{t.ticket_number}</strong></td>
									<td><Link to={`/admin/users/${t.user_id}`}>User #{t.user_id}</Link></td>
									<td>{t.subject}</td>
									<td><StatusBadge status={t.priority} metaMap={TICKET_PRIORITY_META} /></td>
									<td><StatusBadge status={t.status} metaMap={TICKET_STATUS_META} /></td>
									<td>{formatDateTime(t.updated_at)}</td>
									<td>
										<Link to={`/admin/tickets/${t.id}`} className="btn btn-sm btn-secondary">
											Otwórz
										</Link>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}
		</div>
	)
}
