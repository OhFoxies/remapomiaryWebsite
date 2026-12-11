import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert } from '../../components/Alert'
import { Loader } from '../../components/Loader'
import { StatusBadge } from '../../components/StatusBadge'
import { apiFetch } from '../../utils/api'
import {
	formatDateTime,
	formatPrice,
	getErrorMessage,
	ORDER_STATUS_META,
} from '../../utils/formatters'

export function AdminOrdersPage() {
	const [orders, setOrders] = useState([])
	const [statusFilter, setStatusFilter] = useState('')
	const [searchText, setSearchText] = useState('')
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')

	useEffect(() => {
		let active = true
		const params = { limit: 200 }
		if (statusFilter) params.status = statusFilter
		apiFetch('/admin/orders', { params })
			.then((data) => {
				if (active) setOrders(Array.isArray(data) ? data : [])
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
	}, [statusFilter])

	const filteredOrders = orders.filter((o) => {
		if (!searchText.trim()) return true
		const q = searchText.trim().toLowerCase()
		return (
			String(o.id).includes(q) ||
			String(o.user_id).includes(q) ||
			(o.transfer_reference || '').toLowerCase().includes(q)
		)
	})

	return (
		<div className="form-stack" style={{ gap: 18 }}>
			<div className="page-header" style={{ marginBottom: 0 }}>
				<h1>Zarządzanie zamówieniami</h1>
			</div>

			<div className="toolbar">
				<input
					type="search"
					className="form-input"
					style={{ maxWidth: 280 }}
					value={searchText}
					onChange={(e) => setSearchText(e.target.value)}
					placeholder="Szukaj po nr zamówienia, ID usera lub tytule przelewu..."
				/>
				<select
					className="form-select"
					style={{ width: 'auto' }}
					value={statusFilter}
					onChange={(e) => setStatusFilter(e.target.value)}
				>
					<option value="">Wszystkie statusy</option>
					<option value="pending">Oczekuje na płatność (pending)</option>
					<option value="paid">Opłacone (paid)</option>
					<option value="cancelled">Anulowane (cancelled)</option>
					<option value="approved">Zatwierdzone (historyczne)</option>
					<option value="rejected">Odrzucone (historyczne)</option>
				</select>
			</div>

			<Alert variant="error">{error}</Alert>

			{loading ? (
				<Loader text="Ładowanie zamówień..." />
			) : filteredOrders.length === 0 ? (
				<div className="card">
					<p className="muted" style={{ margin: 0 }}>Brak zamówień.</p>
				</div>
			) : (
				<div className="table-wrap">
					<table className="data-table">
						<thead>
							<tr>
								<th>Nr</th>
								<th>Użytkownik</th>
								<th>Data</th>
								<th>Tytuł przelewu</th>
								<th>Licencje</th>
								<th>Kwota</th>
								<th>Status</th>
								<th>Akcje</th>
							</tr>
						</thead>
						<tbody>
							{filteredOrders.map((o) => (
								<tr key={o.id}>
									<td><strong>#{o.id}</strong></td>
									<td><Link to={`/admin/users/${o.user_id}`}>User #{o.user_id}</Link></td>
									<td>{formatDateTime(o.date)}</td>
									<td><code>{o.transfer_reference || '—'}</code></td>
									<td>{o.total_licenses}</td>
									<td><strong>{formatPrice(o.order_total)}</strong></td>
									<td><StatusBadge status={o.status} metaMap={ORDER_STATUS_META} /></td>
									<td>
										<Link to={`/admin/orders/${o.id}`} className="btn btn-sm btn-secondary">
											Obsłuż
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
