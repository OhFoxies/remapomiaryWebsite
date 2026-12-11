import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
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

export function AdminOrderDetailPage() {
	const { id } = useParams()
	const [order, setOrder] = useState(null)
	const [buyer, setBuyer] = useState(null)
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')
	const [success, setSuccess] = useState('')
	const [adminNote, setAdminNote] = useState('')
	const [cancelReason, setCancelReason] = useState('')
	const [working, setWorking] = useState(false)

	const [modal, setModal] = useState({
		open: false,
		title: '',
		consequence: '',
		confirmText: 'Potwierdź',
		variant: 'primary',
		action: null,
	})

	const loadOrder = useCallback(async () => {
		try {
			const data = await apiFetch(`/admin/orders/${id}`)
			setOrder(data)
			if (data.user_id) {
				const u = await apiFetch(`/admin/users/${data.user_id}`).catch(() => null)
				setBuyer(u)
			}
		} catch (err) {
			setError(getErrorMessage(err))
		} finally {
			setLoading(false)
		}
	}, [id])

	useEffect(() => {
		let active = true
		apiFetch(`/admin/orders/${id}`)
			.then(async (data) => {
				if (!active) return
				setOrder(data)
				if (data.user_id) {
					const u = await apiFetch(`/admin/users/${data.user_id}`).catch(() => null)
					if (active) setBuyer(u)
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

	const executeAction = async () => {
		if (!modal.action) return
		setWorking(true)
		setError('')
		setSuccess('')
		try {
			await modal.action()
			setModal((p) => ({ ...p, open: false, action: null }))
			await loadOrder()
		} catch (err) {
			setError(getErrorMessage(err))
		} finally {
			setWorking(false)
		}
	}

	if (loading) return <Loader text="Ładowanie szczegółów zamówienia..." />

	return (
		<div className="form-stack" style={{ gap: 20 }}>
			<div>
				<Link to="/admin/orders" className="btn btn-sm btn-secondary">
					← Wszystkie zamówienia
				</Link>
			</div>

			<Alert variant="success" onClose={() => setSuccess('')}>{success}</Alert>
			<Alert variant="error" onClose={() => setError('')}>{error}</Alert>

			{order ? (
				<>
					<div className="card form-stack">
						<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
							<div>
								<h1 style={{ fontSize: '1.5rem', margin: 0 }}>Zamówienie #{order.id}</h1>
								<div className="muted" style={{ fontSize: '0.88rem' }}>
									Tytuł przelewu: <code>{order.transfer_reference || '—'}</code>
								</div>
							</div>
							<StatusBadge status={order.status} metaMap={ORDER_STATUS_META} />
						</div>

						<div className="grid grid-4">
							<div>
								<div className="muted" style={{ fontSize: '0.84rem' }}>Zamawiający</div>
								{buyer ? (
									<Link to={`/admin/users/${buyer.id}`}>
										<strong>{buyer.login}</strong> ({buyer.company?.company_name})
									</Link>
								) : (
									<Link to={`/admin/users/${order.user_id}`}>User #{order.user_id}</Link>
								)}
							</div>
							<div>
								<div className="muted" style={{ fontSize: '0.84rem' }}>Data złożenia</div>
								<strong>{formatDateTime(order.date)}</strong>
							</div>
							<div>
								<div className="muted" style={{ fontSize: '0.84rem' }}>Łączna liczba licencji</div>
								<strong>{order.total_licenses}</strong>
							</div>
							<div>
								<div className="muted" style={{ fontSize: '0.84rem' }}>Kwota końcowa</div>
								<strong style={{ fontSize: '1.15rem' }}>{formatPrice(order.order_total)}</strong>
							</div>
						</div>
					</div>

					{(order.status === 'pending' || order.status === 'approved') ? (
						<div className="card form-stack">
							<h2>Obsługa płatności i zamówienia</h2>
							<p className="muted" style={{ margin: 0 }}>
								Klient otrzymał już dane do przelewu po złożeniu zamówienia. Po zaksięgowaniu wpłaty
								potwierdź opłacenie.
							</p>
							<div className="grid grid-2">
								<div className="form-field">
									<label className="form-label" htmlFor="ord-note">Notatka administratora (opcjonalna)</label>
									<input
										id="ord-note"
										className="form-input"
										value={adminNote}
										onChange={(e) => setAdminNote(e.target.value)}
										placeholder="np. Przelew zaksięgowany na wyciągu"
									/>
								</div>
								<div className="form-field">
									<label className="form-label" htmlFor="ord-cancel">Powód anulowania (opcjonalny)</label>
									<input
										id="ord-cancel"
										className="form-input"
										value={cancelReason}
										onChange={(e) => setCancelReason(e.target.value)}
										placeholder="np. Brak płatności w terminie / prośba klienta"
									/>
								</div>
							</div>

							<div className="row-actions">
								<button
									type="button"
									className="btn btn-success"
									onClick={() =>
										setModal({
											open: true,
											title: 'Potwierdzenie opłacenia zamówienia',
											consequence: `System przyzna klientowi licencje.`,
											confirmText: 'Potwierdź opłacenie i przyznaj licencje',
											variant: 'success',
											action: async () => {
												await apiFetch(`/admin/orders/${order.id}/confirm-payment`, {
													method: 'POST',
													body: adminNote.trim() ? { admin_note: adminNote.trim() } : {},
												})
												setSuccess('Zamówienie zostało zatwierdzone jako opłacone, a licencje zostały przyznane.')
											},
										})
									}
								>
									Potwierdź opłacenie (przyznaj licencje)
								</button>

								<button
									type="button"
									className="btn btn-danger"
									onClick={() => {
										setModal({
											open: true,
											title: 'Anulowanie zamówienia',
											consequence:
												'Zamówienie zostanie anulowane, ewentualny kod rabatowy zostanie zwolniony, a klient otrzyma powiadomienie e-mail.',
											confirmText: 'Anuluj zamówienie',
											variant: 'danger',
											action: async () => {
												await apiFetch(`/admin/orders/${order.id}/cancel`, {
													method: 'POST',
													body: { reason: cancelReason.trim() || null },
												})
												setSuccess('Zamówienie zostało anulowane.')
											},
										})
									}}
								>
									Anuluj zamówienie
								</button>
							</div>
						</div>
					) : null}

					<div className="table-wrap">
						<table className="data-table">
							<thead>
								<tr>
									<th>Produkt</th>
									<th>Licencji / szt.</th>
									<th>Cena jedn.</th>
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
				open={modal.open}
				title={modal.title}
				targetLabel={order ? `Zamówienie #${order.id} (${formatPrice(order.order_total)})` : ''}
				consequence={modal.consequence}
				confirmText={modal.confirmText}
				confirmVariant={modal.variant}
				loading={working}
				onConfirm={executeAction}
				onCancel={() => setModal((p) => ({ ...p, open: false, action: null }))}
			/>
		</div>
	)
}
