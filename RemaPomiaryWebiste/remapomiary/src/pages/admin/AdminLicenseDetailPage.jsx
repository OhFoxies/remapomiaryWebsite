import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Alert } from '../../components/Alert'
import { ConfirmModal } from '../../components/ConfirmModal'
import { FormField } from '../../components/FormField'
import { Loader } from '../../components/Loader'
import { StatusBadge } from '../../components/StatusBadge'
import { apiFetch } from '../../utils/api'
import {
	formatDateTime,
	formatLicenseExpiry,
	getErrorMessage,
	LICENSE_STATUS_META,
} from '../../utils/formatters'

export function AdminLicenseDetailPage() {
	const { id } = useParams()
	const [license, setLicense] = useState(null)
	const [users, setUsers] = useState([])
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')
	const [success, setSuccess] = useState('')

	const [editForm, setEditForm] = useState({
		expiry_date: '',
		is_activated: false,
		device: '',
		note: '',
	})
	const [transferUserId, setTransferUserId] = useState('')
	const [transferNote, setTransferNote] = useState('')
	const [revokeReason, setRevokeReason] = useState('')

	const [confirmModal, setConfirmModal] = useState({
		open: false,
		title: '',
		consequence: '',
		confirmText: 'Potwierdź',
		variant: 'primary',
		action: null,
	})
	const [working, setWorking] = useState(false)

	const loadData = useCallback(async () => {
		try {
			const [lic, usrs] = await Promise.all([
				apiFetch(`/admin/licenses/${id}`),
				apiFetch('/admin/users', { params: { limit: 500 } }),
			])
			setLicense(lic)
			setUsers(Array.isArray(usrs) ? usrs : [])
			setEditForm({
				expiry_date: lic.expiry_date ? lic.expiry_date.slice(0, 10) : '',
				is_activated: Boolean(lic.is_activated),
				device: lic.device || '',
				note: '',
			})
		} catch (err) {
			setError(getErrorMessage(err))
		} finally {
			setLoading(false)
		}
	}, [id])

	useEffect(() => {
		let active = true
		Promise.all([
			apiFetch(`/admin/licenses/${id}`),
			apiFetch('/admin/users', { params: { limit: 500 } }),
		])
			.then(([lic, usrs]) => {
				if (!active) return
				setLicense(lic)
				setUsers(Array.isArray(usrs) ? usrs : [])
				setEditForm({
					expiry_date: lic.expiry_date ? lic.expiry_date.slice(0, 10) : '',
					is_activated: Boolean(lic.is_activated),
					device: lic.device || '',
					note: '',
				})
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

	const runConfirmed = async () => {
		if (!confirmModal.action) return
		setWorking(true)
		setError('')
		setSuccess('')
		try {
			await confirmModal.action()
			setConfirmModal((prev) => ({ ...prev, open: false, action: null }))
			await loadData()
		} catch (err) {
			setError(getErrorMessage(err))
		} finally {
			setWorking(false)
		}
	}

	const handleUpdateSubmit = (e) => {
		e.preventDefault()
		setConfirmModal({
			open: true,
			title: 'Potwierdź zmianę parametrów licencji',
			consequence:
				'Zmiana daty ważności lub statusu aktywacji wpłynie bezpośrednio na ważność licencji użytkownika.',
			confirmText: 'Zapisz zmiany',
			variant: 'primary',
			action: async () => {
				const payload = {
					is_activated: editForm.is_activated,
					device: editForm.device.trim() || null,
					note: editForm.note.trim() || null,
				}
				if (editForm.expiry_date) {
					payload.expiry_date = new Date(`${editForm.expiry_date}T23:59:59Z`).toISOString()
				}
				await apiFetch(`/admin/licenses/${id}`, {
					method: 'PATCH',
					body: payload,
				})
				setSuccess('Licencja została zaktualizowana.')
			},
		})
	}

	const handleTransferSubmit = (e) => {
		e.preventDefault()
		if (!transferUserId) return
		setConfirmModal({
			open: true,
			title: 'Potwierdź przeniesienie licencji',
			consequence:
				'Licencja zostanie przeniesiona do innego użytkownika, a dotychczasowy właściciel straci do niej dostęp.',
			confirmText: 'Przenieś licencję',
			variant: 'danger',
			action: async () => {
				await apiFetch(`/admin/licenses/${id}/transfer`, {
					method: 'POST',
					body: {
						new_user_id: Number(transferUserId),
						note: transferNote.trim() || null,
					},
				})
				setTransferUserId('')
				setTransferNote('')
				setSuccess('Licencja została przeniesiona do nowego użytkownika.')
			},
		})
	}

	if (loading) return <Loader text="Ładowanie licencji..." />

	return (
		<div className="form-stack" style={{ gap: 20 }}>
			<div className="row-actions" style={{ justifyContent: 'space-between' }}>
				<Link to="/admin/licenses" className="btn btn-sm btn-secondary">
					← Wszystkie licencje
				</Link>
				{license && !license.is_revoked ? (
					<button
						type="button"
						className="btn btn-sm btn-danger"
						onClick={() =>
							setConfirmModal({
								open: true,
								title: 'Odebranie licencji',
								consequence:
									'Licencja zostanie trwale oznaczona jako odebrana i dezaktywowana. Użytkownik otrzyma powiadomienie e-mail.',
								confirmText: 'Odbierz licencję',
								variant: 'danger',
								action: async () => {
									await apiFetch(`/admin/licenses/${id}/revoke`, {
										method: 'POST',
										body: revokeReason.trim() ? { reason: revokeReason.trim() } : {},
									})
									setRevokeReason('')
									setSuccess('Licencja została odebrana.')
								},
							})
						}
					>
						Odbierz licencję
					</button>
				) : null}
			</div>

			<Alert variant="success" onClose={() => setSuccess('')}>{success}</Alert>
			<Alert variant="error" onClose={() => setError('')}>{error}</Alert>

			{license ? (
				<>
					<div className="card">
						<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
							<div>
								<h1 style={{ fontSize: '1.5rem', margin: 0 }}>Licencja #{license.id}</h1>
								<code style={{ fontSize: '1.05rem' }}>{license.license_code}</code>
							</div>
							<StatusBadge status={license.computed_status} metaMap={LICENSE_STATUS_META} />
						</div>
						<div className="muted" style={{ marginTop: 10, fontSize: '0.9rem' }}>
							Właściciel: <Link to={`/admin/users/${license.user_id}`}>User #{license.user_id}</Link> •
							Ważność: <strong>{formatLicenseExpiry(license.expiry_date)}</strong> •
							Odświeżenie do:{' '}
							<strong>
								{license.refresh_due_at ? formatDateTime(license.refresh_due_at) : '—'}
							</strong>{' '}
							• Utworzona: {formatDateTime(license.created_at)}
						</div>
					</div>

					<div className="grid grid-2" style={{ alignItems: 'start' }}>
						<form onSubmit={handleUpdateSubmit} className="card form-stack">
							<h2>Edycja ważności i aktywacji</h2>
							<FormField
								label="Data wygaśnięcia (opcjonalnie)"
								hint="Pozostaw puste dla licencji dożywotniej (bezterminowej)."
							>
								<input
									type="date"
									className="form-input"
									value={editForm.expiry_date}
									onChange={(e) => setEditForm((p) => ({ ...p, expiry_date: e.target.value }))}
								/>
							</FormField>
							<FormField label="Przypisane urządzenie">
								<input
									className="form-input"
									value={editForm.device}
									onChange={(e) => setEditForm((p) => ({ ...p, device: e.target.value }))}
								/>
							</FormField>
							<label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
								<input
									type="checkbox"
									checked={editForm.is_activated}
									onChange={(e) => setEditForm((p) => ({ ...p, is_activated: e.target.checked }))}
								/>
								Zajęta (przypisana do urządzenia — odznaczenie zwalnia licencję na status „Wolna”)
							</label>
							<FormField label="Notatka do audytu">
								<input
									className="form-input"
									value={editForm.note}
									onChange={(e) => setEditForm((p) => ({ ...p, note: e.target.value }))}
								/>
							</FormField>
							<button type="submit" className="btn btn-primary">
								Zapisz zmiany licencji
							</button>
						</form>

						<div className="form-stack">
							<form onSubmit={handleTransferSubmit} className="card form-stack">
								<h2>Przeniesienie licencji</h2>
								<FormField label="Nowy właściciel">
									<select
										className="form-select"
										value={transferUserId}
										onChange={(e) => setTransferUserId(e.target.value)}
										required
									>
										<option value="">Wybierz użytkownika...</option>
										{users
											.filter((u) => u.id !== license.user_id)
											.map((u) => (
												<option key={u.id} value={u.id}>
													#{u.id} {u.login} ({u.email})
												</option>
											))}
									</select>
								</FormField>
								<FormField label="Powód / notatka">
									<input
										className="form-input"
										value={transferNote}
										onChange={(e) => setTransferNote(e.target.value)}
									/>
								</FormField>
								<button type="submit" className="btn btn-secondary">
									Przenieś licencję
								</button>
							</form>

							{!license.is_revoked ? (
								<div className="card form-stack">
									<h2>Powód odebrania (opcjonalny)</h2>
									<input
										className="form-input"
										value={revokeReason}
										onChange={(e) => setRevokeReason(e.target.value)}
										placeholder="Wpisz powód przed kliknięciem 'Odbierz licencję'"
									/>
								</div>
							) : null}
						</div>
					</div>

					<section className="card form-stack">
						<h2>Historia operacji (Audit Log)</h2>
						{(license.audit_logs || []).length === 0 ? (
							<p className="muted">Brak wpisów w historii.</p>
						) : (
							<div className="table-wrap">
								<table className="data-table">
									<thead>
										<tr>
											<th>Data</th>
											<th>Akcja</th>
											<th>Poprzedni / Nowy użytkownik</th>
											<th>Szczegóły</th>
										</tr>
									</thead>
									<tbody>
										{license.audit_logs.map((log) => (
											<tr key={log.id}>
												<td>{formatDateTime(log.created_at)}</td>
												<td><code>{log.action}</code></td>
												<td>
													{log.previous_user_id || '—'} → {log.new_user_id || '—'}
												</td>
												<td>{log.details || '—'}</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
						)}
					</section>
				</>
			) : null}

			<ConfirmModal
				open={confirmModal.open}
				title={confirmModal.title}
				targetLabel={license ? license.license_code : ''}
				consequence={confirmModal.consequence}
				confirmText={confirmModal.confirmText}
				confirmVariant={confirmModal.variant}
				loading={working}
				onConfirm={runConfirmed}
				onCancel={() => setConfirmModal((p) => ({ ...p, open: false, action: null }))}
			/>
		</div>
	)
}
