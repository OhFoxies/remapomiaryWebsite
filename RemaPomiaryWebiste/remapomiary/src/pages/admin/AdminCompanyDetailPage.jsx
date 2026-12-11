import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Alert } from '../../components/Alert'
import { FormField } from '../../components/FormField'
import { Loader } from '../../components/Loader'
import { StatusBadge } from '../../components/StatusBadge'
import { apiFetch } from '../../utils/api'
import {
	formatDate,
	formatLicenseExpiry,
	formatPrice,
	getErrorMessage,
	ORDER_STATUS_META,
} from '../../utils/formatters'

export function AdminCompanyDetailPage() {
	const { id } = useParams()
	const [company, setCompany] = useState(null)
	const [form, setForm] = useState({
		company_name: '',
		nip: '',
		street: '',
		city: '',
		postal_code: '',
	})
	const [loading, setLoading] = useState(true)
	const [saving, setSaving] = useState(false)
	const [error, setError] = useState('')
	const [success, setSuccess] = useState('')

	useEffect(() => {
		let active = true
		apiFetch(`/admin/companies/${id}`)
			.then((data) => {
				if (!active) return
				setCompany(data)
				setForm({
					company_name: data.company_name,
					nip: data.nip,
					street: data.street,
					city: data.city,
					postal_code: data.postal_code,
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

	const handleSave = async (e) => {
		e.preventDefault()
		setSaving(true)
		setError('')
		setSuccess('')
		try {
			const updated = await apiFetch(`/admin/companies/${id}`, {
				method: 'PATCH',
				body: form,
			})
			setCompany(updated)
			setSuccess('Dane firmy zostały zaktualizowane.')
		} catch (err) {
			setError(getErrorMessage(err))
		} finally {
			setSaving(false)
		}
	}

	if (loading) return <Loader text="Ładowanie danych firmy..." />

	return (
		<div className="form-stack" style={{ gap: 20 }}>
			<div>
				<Link to="/admin/companies" className="btn btn-sm btn-secondary">
					← Wszystkie firmy
				</Link>
			</div>

			<Alert variant="success" onClose={() => setSuccess('')}>{success}</Alert>
			<Alert variant="error" onClose={() => setError('')}>{error}</Alert>

			{company ? (
				<>
					<div className="grid grid-2" style={{ alignItems: 'start' }}>
						<form onSubmit={handleSave} className="card form-stack">
							<h1 style={{ fontSize: '1.45rem' }}>{company.company_name}</h1>
							<FormField label="Nazwa firmy">
								<input
									className="form-input"
									value={form.company_name}
									onChange={(e) => setForm((p) => ({ ...p, company_name: e.target.value }))}
									required
								/>
							</FormField>
							<FormField label="NIP">
								<input
									className="form-input"
									value={form.nip}
									onChange={(e) => setForm((p) => ({ ...p, nip: e.target.value }))}
									required
								/>
							</FormField>
							<FormField label="Ulica">
								<input
									className="form-input"
									value={form.street}
									onChange={(e) => setForm((p) => ({ ...p, street: e.target.value }))}
									required
								/>
							</FormField>
							<div className="grid grid-2">
								<FormField label="Miasto">
									<input
										className="form-input"
										value={form.city}
										onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
										required
									/>
								</FormField>
								<FormField label="Kod pocztowy">
									<input
										className="form-input"
										value={form.postal_code}
										onChange={(e) => setForm((p) => ({ ...p, postal_code: e.target.value }))}
										required
									/>
								</FormField>
							</div>
							<button type="submit" className="btn btn-primary" disabled={saving}>
								{saving ? 'Zapisywanie...' : 'Zapisz dane firmy'}
							</button>
						</form>

						<section className="card form-stack">
							<h2>Przypisani użytkownicy ({(company.users || []).length})</h2>
							{(company.users || []).length === 0 ? (
								<p className="muted">Brak użytkowników.</p>
							) : (
								company.users.map((u) => (
									<div key={u.id} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: 8 }}>
										<div>
											<Link to={`/admin/users/${u.id}`}><strong>{u.login}</strong></Link>
											<div className="muted" style={{ fontSize: '0.84rem' }}>{u.email}</div>
										</div>
										<span className={`badge ${u.is_active ? 'badge-success' : 'badge-danger'}`}>
											{u.is_active ? 'Aktywny' : 'Nieaktywny'}
										</span>
									</div>
								))
							)}
						</section>
					</div>

					<div className="grid grid-2">
						<section className="card">
							<h2>Licencje firmy ({(company.licenses || []).length})</h2>
							{(company.licenses || []).length === 0 ? (
								<p className="muted">Brak licencji.</p>
							) : (
								<div className="form-stack" style={{ gap: 8 }}>
									{company.licenses.map((lic) => (
										<div key={lic.id} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: 8 }}>
											<Link to={`/admin/licenses/${lic.id}`}><code>{lic.license_code}</code></Link>
											<span className="muted">{formatLicenseExpiry(lic.expiry_date)}</span>
										</div>
									))}
								</div>
							)}
						</section>

						<section className="card">
							<h2>Zamówienia firmy ({(company.orders || []).length})</h2>
							{(company.orders || []).length === 0 ? (
								<p className="muted">Brak zamówień.</p>
							) : (
								<div className="form-stack" style={{ gap: 8 }}>
									{company.orders.map((ord) => (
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
		</div>
	)
}
