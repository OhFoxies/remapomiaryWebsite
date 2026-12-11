import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { Alert } from '../../components/Alert'
import { ConfirmModal } from '../../components/ConfirmModal'
import { Loader } from '../../components/Loader'
import { StatusBadge } from '../../components/StatusBadge'
import { apiFetch } from '../../utils/api'
import {
	formatDateTime,
	formatPrice,
	getErrorMessage,
	ORDER_STATUS_META,
} from '../../utils/formatters'

export function UserOrderDetailPage() {

	const { id } = useParams()
	const location = useLocation()
	const [order, setOrder] = useState(null)
	const [transferDetails, setTransferDetails] = useState(null)
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')
	const [success, setSuccess] = useState(
		location.state?.justCreated
			? 'Zamówienie zostało złożone i oczekuje na płatność.'
			: '',
	)
	const [cancelModalOpen, setCancelModalOpen] = useState(false)
	const [cancelling, setCancelling] = useState(false)

	useEffect(() => {
		let active = true
		apiFetch(`/orders/${id}`)
			.then(async (data) => {
				if (!active) return
				setOrder(data)
				if (data.transfer_details) {
					setTransferDetails(data.transfer_details)
				} else if (data.status === 'pending' || data.status === 'approved' || data.status === 'paid') {
					const td = await apiFetch(`/orders/${id}/transfer-details`).catch(() => null)
					if (active) setTransferDetails(td)
				} else {
					setTransferDetails(null)
				}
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

	const handleCancelOrder = async () => {
		setCancelling(true)
		setError('')
		try {
			const updated = await apiFetch(`/orders/${id}/cancel`, { method: 'POST' })
			setOrder(updated)
			setTransferDetails(null)
			setSuccess('Zamówienie zostało anulowane.')
			setCancelModalOpen(false)
		} catch (err) {
			setError(getErrorMessage(err))
		} finally {
			setCancelling(false)
		}
	}

	if (loading) return <Loader text="Ładowanie szczegółów zamówienia..." />

	const canCancel = order && (order.status === 'pending' || order.status === 'approved')

	return (
		<div className="form-stack" style={{ gap: 18 }}>
			<div className="row-actions" style={{ justifyContent: 'space-between' }}>
				<Link to="/app/orders" className="btn btn-sm btn-secondary">
					← Wszystkie zamówienia
				</Link>
				{canCancel ? (
					<button
						type="button"
						className="btn btn-sm btn-danger"
						onClick={() => setCancelModalOpen(true)}
					>
						Anuluj zamówienie
					</button>
				) : null}
			</div>

			<Alert variant="success" onClose={() => setSuccess('')}>{success}</Alert>
			<Alert variant="error">{error}</Alert>

			{order ? (
				<>
					<div className="card form-stack">
						<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
							<h1 style={{ fontSize: '1.5rem', margin: 0 }}>Zamówienie #{order.id}</h1>
							<StatusBadge status={order.status} metaMap={ORDER_STATUS_META} />
						</div>

						<div className="grid grid-4">
							<div>
								<div className="muted" style={{ fontSize: '0.84rem' }}>Data złożenia</div>
								<strong>{formatDateTime(order.date)}</strong>
							</div>
							<div>
								<div className="muted" style={{ fontSize: '0.84rem' }}>Łączna liczba licencji</div>
								<strong>{order.total_licenses}</strong>
							</div>
							<div>
								<div className="muted" style={{ fontSize: '0.84rem' }}>Rabat</div>
								<strong>
									{order.discount_amount > 0
										? `−${formatPrice(order.discount_amount)} (${order.discount_code_snapshot || ''})`
										: 'Brak'}
								</strong>
							</div>
							<div>
								<div className="muted" style={{ fontSize: '0.84rem' }}>Kwota końcowa</div>
								<strong style={{ fontSize: '1.15rem' }}>{formatPrice(order.order_total)}</strong>
							</div>
						</div>

						{order.status === 'pending' || order.status === 'approved' ? (
							<Alert variant="info">
								Zamówienie oczekuje na płatność. Wykonaj przelew tradycyjny na poniższe dane — po
								zaksięgowaniu wpłaty przez administratora licencje pojawią się na Twoim koncie.
							</Alert>
						) : null}

						{order.status === 'paid' ? (
							<Alert variant="success">
								Płatność została potwierdzona ({formatDateTime(order.paid_at)}). Przyznane
								dożywotnie licencje znajdziesz w zakładce <Link to="/app">Licencje</Link>.
							</Alert>
						) : null}
					</div>

					{transferDetails ? (
						<div className="card form-stack" style={{ borderColor: 'var(--primary-border)', background: 'var(--primary-soft)' }}>
							<h2 style={{ fontSize: '1.2rem' }}>Dane do przelewu tradycyjnego</h2>
							<div className="grid grid-2">
								<div>
									<div className="muted" style={{ fontSize: '0.84rem' }}>Odbiorca</div>
									<strong>{transferDetails.account_name}</strong>
								</div>
								<div>
									<div className="muted" style={{ fontSize: '0.84rem' }}>Bank</div>
									<strong>{transferDetails.bank_name}</strong>
								</div>
								<div>
									<div className="muted" style={{ fontSize: '0.84rem' }}>Numer konta</div>
									<code>{transferDetails.account_number}</code>
								</div>
								<div>
									<div className="muted" style={{ fontSize: '0.84rem' }}>Tytuł przelewu</div>
									<code>{transferDetails.transfer_reference}</code>
								</div>
								<div>
									<div className="muted" style={{ fontSize: '0.84rem' }}>Kwota</div>
									<strong>{formatPrice(transferDetails.amount)}</strong>
								</div>
							</div>
							<p className="muted" style={{ margin: 0, fontSize: '0.92rem' }}>
								{transferDetails.instructions}
							</p>
						</div>
					) : null}

					<div className="table-wrap">
						<table className="data-table">
							<thead>
								<tr>
									<th>Produkt (historyczny)</th>
									<th>Licencji / szt.</th>
									<th>Cena jednostkowa</th>
									<th>Ilość</th>
									<th>Razem</th>
								</tr>
							</thead>
							<tbody>
								{(order.order_items || []).map((item) => (
									<tr key={item.id}>
										<td><strong>{item.product_name || `Produkt #${item.product_id}`}</strong></td>
										<td>{item.licenses_per_unit}</td>
										<td>{formatPrice(item.unit_price)}</td>
										<td>{item.quantity}</td>
										<td><strong>{formatPrice(item.line_total)}</strong></td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</>
			) : null}

			<ConfirmModal
				open={cancelModalOpen}
				title="Anulowanie zamówienia"
				targetLabel={order ? `Zamówienie #${order.id}` : ''}
				consequence="Zamówienie zostanie oznaczone jako anulowane, a ewentualne użycie kodu rabatowego zostanie zwolnione. Tej operacji nie można cofnąć."
				confirmText="Anuluj zamówienie"
				loading={cancelling}
				onConfirm={handleCancelOrder}
				onCancel={() => setCancelModalOpen(false)}
			/>
		</div>
	)
}
