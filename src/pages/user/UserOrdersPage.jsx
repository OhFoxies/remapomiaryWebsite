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

export function UserOrdersPage() {
	const [orders, setOrders] = useState([])
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')

	const [transferModalOrder, setTransferModalOrder] = useState(null)

	useEffect(() => {
		let active = true
		apiFetch('/orders', { params: { limit: 100 } })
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
	}, [])

	return (
		<div className="form-stack" style={{ gap: 18 }}>
			<div className="page-header" style={{ marginBottom: 0 }}>
				<h1>Moje zamówienia</h1>
				<Link to="/app/shop" className="btn btn-primary">
					Przejdź do sklepu
				</Link>
			</div>

			<Alert variant="info">
				Jeśli chcesz zamówić nowe licencje, przejdź do zakładki{' '}
				<Link to="/app/shop"><strong>Sklep</strong></Link>. Tutaj możesz śledzić swoje zamówienia
				oraz sprawdzić dane do przelewu.
			</Alert>

			<Alert variant="error">{error}</Alert>

			{loading ? (
				<Loader text="Ładowanie zamówień..." />
			) : orders.length === 0 ? (
				<div className="card">
					<p className="muted" style={{ margin: 0 }}>
						Nie masz jeszcze żadnych zamówień. Aby kupić licencje, przejdź do zakładki{' '}
						<Link to="/app/shop">Sklep</Link>.
					</p>
				</div>
			) : (
				<div className="table-wrap">
					<table className="data-table">
						<thead>
							<tr>
								<th>Nr</th>
								<th>Data złożenia</th>
								<th>Licencje</th>
								<th>Kwota</th>
								<th>Status</th>
								<th>Akcje</th>
							</tr>
						</thead>
						<tbody>
							{orders.map((order) => (
								<tr key={order.id}>
									<td><strong>#{order.id}</strong></td>
									<td>{formatDateTime(order.date)}</td>
									<td>{order.total_licenses}</td>
									<td><strong>{formatPrice(order.order_total)}</strong></td>
									<td>
										<StatusBadge status={order.status} metaMap={ORDER_STATUS_META} />
									</td>
									<td>
										<div className="row-actions">
											{order.transfer_details && (order.status === 'pending' || order.status === 'approved') ? (
												<button
													type="button"
													className="btn btn-sm btn-primary"
													onClick={() => setTransferModalOrder(order)}
												>
													Dane do przelewu
												</button>
											) : null}
											<Link to={`/app/orders/${order.id}`} className="btn btn-sm btn-secondary">
												Szczegóły
											</Link>
										</div>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}

			{transferModalOrder && transferModalOrder.transfer_details ? (
				<div className="modal-backdrop" role="dialog" aria-modal="true">
					<div className="modal-panel fade-in">
						<h3>Dane do przelewu — Zamówienie #{transferModalOrder.id}</h3>
						<div className="form-stack" style={{ gap: 8, marginTop: 12 }}>
							<div>
								<div className="muted" style={{ fontSize: '0.84rem' }}>Odbiorca</div>
								<strong>{transferModalOrder.transfer_details.account_name}</strong>
							</div>
							<div>
								<div className="muted" style={{ fontSize: '0.84rem' }}>Bank</div>
								<strong>{transferModalOrder.transfer_details.bank_name}</strong>
							</div>
							<div>
								<div className="muted" style={{ fontSize: '0.84rem' }}>Numer konta</div>
								<code>{transferModalOrder.transfer_details.account_number}</code>
							</div>
							<div>
								<div className="muted" style={{ fontSize: '0.84rem' }}>Kwota</div>
								<strong>{formatPrice(transferModalOrder.transfer_details.amount)}</strong>
							</div>
							<div>
								<div className="muted" style={{ fontSize: '0.84rem' }}>Tytuł przelewu</div>
								<code>{transferModalOrder.transfer_details.transfer_reference}</code>
							</div>
							<p className="muted" style={{ margin: 0, fontSize: '0.88rem' }}>
								{transferModalOrder.transfer_details.instructions}
							</p>
						</div>
						<div className="modal-actions">
							<button
								type="button"
								className="btn btn-primary"
								onClick={() => setTransferModalOrder(null)}
							>
								Zamknij
							</button>
						</div>
					</div>
				</div>
			) : null}
		</div>
	)
}
