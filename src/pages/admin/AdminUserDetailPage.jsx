import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Alert } from '../../components/Alert'
import { ConfirmModal } from '../../components/ConfirmModal'
import { FormField } from '../../components/FormField'
import { Loader } from '../../components/Loader'
import { StatusBadge } from '../../components/StatusBadge'
import { apiFetch } from '../../utils/api'
import {
	formatDate,
	formatDateTime,
	formatLicenseExpiry,
	formatPrice,
	getErrorMessage,
	ORDER_STATUS_META,
} from '../../utils/formatters'

export function AdminUserDetailPage() {
	const { id } = useParams()
	const [user, setUser] = useState(null)
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')
	const [success, setSuccess] = useState('')

	const [accountForm, setAccountForm] = useState({
		login: '',
		email: '',
		role: 'user',
		is_active: true,
	})
	const [companyForm, setCompanyForm] = useState({
		company_name: '',
		nip: '',
		street: '',
		city: '',
		postal_code: '',
	})

	const [confirmState, setConfirmState] = useState({
		open: false,
		title: '',
		consequence: '',
		action: null,
	})
	const [saving, setSaving] = useState(false)

	const loadUser = useCallback(async () => {
		setError('')
		try {
			const data = await apiFetch(`/admin/users/${id}`)
			setUser(data)
			setAccountForm({
				login: data.login,
				email: data.email,
				role: data.role,
				is_active: data.is_active,
			})
			if (data.company) {
				setCompanyForm({
					company_name: data.company.company_name,
					nip: data.company.nip,
					street: data.company.street,
					city: data.company.city,
					postal_code: data.company.postal_code,
				})
			}
		} catch (err) {
			setError(getErrorMessage(err))
		} finally {
			setLoading(false)
		}
	}, [id])

	useEffect(() => {
		let active = true
		apiFetch(`/admin/users/${id}`)
			.then((data) => {
				if (!active) return
				setUser(data)
				setAccountForm({
					login: data.login,
					email: data.email,
					role: data.role,
					is_active: data.is_active,
				})
				if (data.company) {
					setCompanyForm({
						company_name: data.company.company_name,
						nip: data.company.nip,
						street: data.company.street,
						city: data.company.city,
						postal_code: data.company.postal_code,
					})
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

	const executeConfirmedAction = async () => {
		if (!confirmState.action) return
		setSaving(true)
		setError('')
		setSuccess('')
		try {
			await confirmState.action()
			setConfirmState({ open: false, title: '', consequence: '', action: null })
			await loadUser()
		} catch (err) {
			setError(getErrorMessage(err))
		} finally {
			setSaving(false)
		}
	}

	const handleSaveAccount = async (e) => {
		e.preventDefault()
		const roleChanged = accountForm.role !== user?.role
		const statusChanged = accountForm.is_active !== user?.is_active
		const runUpdate = async () => {
			await apiFetch(`/admin/users/${id}`, {
				method: 'PATCH',
				body: accountForm,
			})
			setSuccess('Dane konta użytkownika zostały zaktualizowane.')
		}

		if (roleChanged || statusChanged) {
			setConfirmState({
				open: true,
				title: 'Potwierdzenie zmiany uprawnień / statusu konta',
				consequence:
					'Zmieniasz rolę lub status aktywności użytkownika. Dezaktywacja konta natychmiast unieważnia wszystkie sesje.',
				action: runUpdate,
			})
		} else {
			setSaving(true)
			try {
				await runUpdate()
				await loadUser()
			} catch (err) {
				setError(getErrorMessage(err))
			} finally {
				setSaving(false)
			}
		}
	}

	const handleSaveCompany = async (e) => {
		e.preventDefault()
		setSaving(true)
		setError('')
		setSuccess('')
		try {
			await apiFetch(`/admin/users/${id}`, {
				method: 'PATCH',
				body: { company: companyForm },
			})
			setSuccess('Dane powiązanej firmy zostały zapisane.')
			await loadUser()
		} catch (err) {
			setError(getErrorMessage(err))
		} finally {
			setSaving(false)
		}
	}

	if (loading) return <Loader text="Ładowanie szczegółów użytkownika..." />

	return (
		<div className="form-stack" style={{ gap: 20 }}>
			<div className="row-actions" style={{ justifyContent: 'space-between' }}>
				<Link to="/admin/users" className="btn btn-sm btn-secondary">
					← Wszyscy użytkownicy
				</Link>
				{user ? (
					user.is_active ? (
						<button
							type="button"
							className="btn btn-sm btn-danger"
							onClick={() =>
								setConfirmState({
									open: true,
									title: 'Dezaktywacja konta użytkownika',
									consequence:
										'Użytkownik straci możliwość logowania, a wszystkie jego sesje odświeżania zostaną natychmiast unieważnione.',
									action: async () => {
										await apiFetch(`/admin/users/${id}/deactivate`, { method: 'POST' })
										setSuccess('Konto zostało dezaktywowane.')
									},
								})
							}
						>
							Dezaktywuj konto
						</button>
					) : (
						<button
							type="button"
							className="btn btn-sm btn-success"
							onClick={() =>
								setConfirmState({
									open: true,
									title: 'Aktywacja konta użytkownika',
									consequence: 'Użytkownik odzyska możliwość logowania i korzystania z portalu.',
									action: async () => {
										await apiFetch(`/admin/users/${id}/activate`, { method: 'POST' })
										setSuccess('Konto zostało aktywowane.')
									},
								})
							}
						>
							Aktywuj konto
						</button>
					)
				) : null}
			</div>

			<Alert variant="success" onClose={() => setSuccess('')}>{success}</Alert>
			<Alert variant="error" onClose={() => setError('')}>{error}</Alert>

			{user ? (
				<>
					<div className="card">
						<h1 style={{ fontSize: '1.5rem' }}>
							Użytkownik #{user.id}: {user.login}
						</h1>
						<p className="muted" style={{ margin: 0 }}>
							Data rejestracji: {formatDateTime(user.created_at)}
						</p>
					</div>

					<div className="grid grid-2">
						<form onSubmit={handleSaveAccount} className="card form-stack">
							<h2>Dane konta i uprawnienia</h2>
							<FormField label="Login">
								<input
									className="form-input"
									value={accountForm.login}
									onChange={(e) => setAccountForm((p) => ({ ...p, login: e.target.value }))}
									required
								/>
							</FormField>
							<FormField label="E-mail">
								<input
									type="email"
									className="form-input"
									value={accountForm.email}
									onChange={(e) => setAccountForm((p) => ({ ...p, email: e.target.value }))}
									required
								/>
							</FormField>
							<FormField label="Rola">
								<select
									className="form-select"
									value={accountForm.role}
									onChange={(e) => setAccountForm((p) => ({ ...p, role: e.target.value }))}
								>
									<option value="user">user</option>
									<option value="admin">admin</option>
								</select>
							</FormField>
							<label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
								<input
									type="checkbox"
									checked={accountForm.is_active}
									onChange={(e) => setAccountForm((p) => ({ ...p, is_active: e.target.checked }))}
								/>
								Konto aktywne
							</label>
							<button type="submit" className="btn btn-primary" disabled={saving}>
								Zapisz dane konta
							</button>
						</form>

						<form onSubmit={handleSaveCompany} className="card form-stack">
							<h2>Dane powiązanej firmy</h2>
							<FormField label="Nazwa firmy">
								<input
									className="form-input"
									value={companyForm.company_name}
									onChange={(e) => setCompanyForm((p) => ({ ...p, company_name: e.target.value }))}
									required
								/>
							</FormField>
							<FormField label="NIP">
								<input
									className="form-input"
									value={companyForm.nip}
									onChange={(e) => setCompanyForm((p) => ({ ...p, nip: e.target.value }))}
									required
								/>
							</FormField>
							<FormField label="Ulica">
								<input
									className="form-input"
									value={companyForm.street}
									onChange={(e) => setCompanyForm((p) => ({ ...p, street: e.target.value }))}
									required
								/>
							</FormField>
							<div className="grid grid-2">
								<FormField label="Miasto">
									<input
										className="form-input"
										value={companyForm.city}
										onChange={(e) => setCompanyForm((p) => ({ ...p, city: e.target.value }))}
										required
									/>
								</FormField>
								<FormField label="Kod pocztowy">
									<input
										className="form-input"
										value={companyForm.postal_code}
										onChange={(e) => setCompanyForm((p) => ({ ...p, postal_code: e.target.value }))}
										required
									/>
								</FormField>
							</div>
							<button type="submit" className="btn btn-primary" disabled={saving}>
								Zapisz dane firmy
							</button>
						</form>
					</div>

					<div className="grid grid-2">
						<section className="card">
							<h2>Przypisane licencje ({(user.licenses || []).length})</h2>
							{(user.licenses || []).length === 0 ? (
								<p className="muted">Brak licencji.</p>
							) : (
								<div className="form-stack" style={{ gap: 8 }}>
									{user.licenses.map((lic) => (
										<div key={lic.id} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: 8 }}>
											<div>
												<Link to={`/admin/licenses/${lic.id}`}><code>{lic.license_code}</code></Link>
												<div className="muted" style={{ fontSize: '0.84rem' }}>
													Ważność: {formatLicenseExpiry(lic.expiry_date)} •{' '}
													{lic.computed_status === 'occupied'
														? 'Zajęta'
														: lic.computed_status === 'needs_refresh'
															? 'Wymaga odświeżenia'
															: 'Wolna'}
												</div>
											</div>
											{lic.is_revoked ? <span className="badge badge-danger">Odebrana</span> : null}
										</div>
									))}
								</div>
							)}
						</section>

						<section className="card">
							<h2>Historia zamówień ({(user.orders || []).length})</h2>
							{(user.orders || []).length === 0 ? (
								<p className="muted">Brak zamówień.</p>
							) : (
								<div className="form-stack" style={{ gap: 8 }}>
									{user.orders.map((ord) => (
										<div key={ord.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: 8 }}>
											<div>
												<Link to={`/admin/orders/${ord.id}`}><strong>Zamówienie #{ord.id}</strong></Link>
												<div className="muted" style={{ fontSize: '0.84rem' }}>
													{formatDate(ord.date)} • {formatPrice(ord.order_total)}
												</div>
											</div>
											<StatusBadge status={ord.status} metaMap={ORDER_STATUS_META} />
										</div>
									))}
								</div>
							)}
						</section>
					</div>
				</>
			) : null}

			<ConfirmModal
				open={confirmState.open}
				title={confirmState.title}
				targetLabel={user ? `${user.login} (${user.email})` : ''}
				consequence={confirmState.consequence}
				confirmVariant={accountForm.is_active ? 'primary' : 'danger'}
				loading={saving}
				onConfirm={executeConfirmedAction}
				onCancel={() => setConfirmState({ open: false, title: '', consequence: '', action: null })}
			/>
		</div>
	)
}
