import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert } from '../../components/Alert'
import { FormField } from '../../components/FormField'
import { Loader } from '../../components/Loader'
import { StatusBadge } from '../../components/StatusBadge'
import { apiFetch } from '../../utils/api'
import {
	formatLicenseExpiry,
	getErrorMessage,
	LICENSE_STATUS_META,
} from '../../utils/formatters'

export function AdminLicensesPage() {
	const [licenses, setLicenses] = useState([])
	const [users, setUsers] = useState([])
	const [codeQuery, setCodeQuery] = useState('')
	const [userIdFilter, setUserIdFilter] = useState('')
	const [statusFilter, setStatusFilter] = useState('all')
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')
	const [success, setSuccess] = useState('')

	const [grantForm, setGrantForm] = useState({
		user_id: '',
		expiry_date: '',
		device: '',
		note: '',
	})
	const [granting, setGranting] = useState(false)

	const loadData = useCallback(async () => {
		setLoading(true)
		setError('')
		try {
			const params = { limit: 200 }
			if (codeQuery.trim()) params.license_code = codeQuery.trim()
			if (userIdFilter) params.user_id = Number(userIdFilter)
			const [lics, usrs] = await Promise.all([
				apiFetch('/admin/licenses', { params }),
				apiFetch('/admin/users', { params: { limit: 500 } }),
			])
			setLicenses(Array.isArray(lics) ? lics : [])
			setUsers(Array.isArray(usrs) ? usrs : [])
		} catch (err) {
			setError(getErrorMessage(err))
		} finally {
			setLoading(false)
		}
	}, [codeQuery, userIdFilter])

	useEffect(() => {
		let active = true
		const params = { limit: 200 }
		if (codeQuery.trim()) params.license_code = codeQuery.trim()
		if (userIdFilter) params.user_id = Number(userIdFilter)
		Promise.all([
			apiFetch('/admin/licenses', { params }),
			apiFetch('/admin/users', { params: { limit: 500 } }),
		])
			.then(([lics, usrs]) => {
				if (!active) return
				setLicenses(Array.isArray(lics) ? lics : [])
				setUsers(Array.isArray(usrs) ? usrs : [])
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
	}, [codeQuery, userIdFilter])

	const usersById = Object.fromEntries(users.map((u) => [u.id, u]))

	const displayedLicenses =
		statusFilter === 'all'
			? licenses
			: licenses.filter((l) => l.computed_status === statusFilter)

	const handleGrant = async (e) => {
		e.preventDefault()
		setError('')
		setSuccess('')
		setGranting(true)
		try {
			const payload = {
				user_id: Number(grantForm.user_id),
				device: grantForm.device.trim() || null,
				note: grantForm.note.trim() || null,
			}
			if (grantForm.expiry_date) {
				payload.expiry_date = new Date(`${grantForm.expiry_date}T23:59:59Z`).toISOString()
			}
			const created = await apiFetch('/admin/licenses', {
				method: 'POST',
				body: payload,
			})
			setGrantForm({ user_id: '', expiry_date: '', device: '', note: '' })
			setSuccess(`Przyznano licencję ${created.license_code}.`)
			await loadData()
		} catch (err) {
			setError(getErrorMessage(err))
		} finally {
			setGranting(false)
		}
	}

	return (
		<div className="form-stack" style={{ gap: 20 }}>
			<div className="page-header" style={{ marginBottom: 0 }}>
				<h1>Zarządzanie licencjami</h1>
			</div>

			<Alert variant="success" onClose={() => setSuccess('')}>{success}</Alert>
			<Alert variant="error" onClose={() => setError('')}>{error}</Alert>

			<form onSubmit={handleGrant} className="card form-stack">
				<h2 style={{ fontSize: '1.15rem' }}>Ręczne przyznanie licencji</h2>
				<div className="grid grid-4">
					<FormField label="Użytkownik" htmlFor="grant-user">
						<select
							id="grant-user"
							className="form-select"
							value={grantForm.user_id}
							onChange={(e) => setGrantForm((p) => ({ ...p, user_id: e.target.value }))}
							required
						>
							<option value="">Wybierz użytkownika...</option>
							{users.map((u) => (
								<option key={u.id} value={u.id}>
									#{u.id} {u.login} ({u.email})
								</option>
							))}
						</select>
					</FormField>
					<FormField
						label="Data wygaśnięcia (opcjonalnie)"
						htmlFor="grant-exp"
						hint="Pozostaw puste dla licencji dożywotniej."
					>
						<input
							id="grant-exp"
							type="date"
							className="form-input"
							value={grantForm.expiry_date}
							onChange={(e) => setGrantForm((p) => ({ ...p, expiry_date: e.target.value }))}
						/>
					</FormField>
					<FormField label="Urządzenie (opcjonalnie)" htmlFor="grant-dev">
						<input
							id="grant-dev"
							className="form-input"
							value={grantForm.device}
							onChange={(e) => setGrantForm((p) => ({ ...p, device: e.target.value }))}
						/>
					</FormField>
					<FormField label="Notatka (opcjonalnie)" htmlFor="grant-note">
						<input
							id="grant-note"
							className="form-input"
							value={grantForm.note}
							onChange={(e) => setGrantForm((p) => ({ ...p, note: e.target.value }))}
						/>
					</FormField>
				</div>
				<div>
					<button type="submit" className="btn btn-primary" disabled={granting}>
						{granting ? 'Przyznawanie...' : 'Przyznaj licencję'}
					</button>
				</div>
			</form>

			<form
				onSubmit={(e) => {
					e.preventDefault()
					loadData()
				}}
				className="toolbar"
			>
				<input
					type="search"
					className="form-input"
					style={{ maxWidth: 260 }}
					value={codeQuery}
					onChange={(e) => setCodeQuery(e.target.value)}
					placeholder="Szukaj po kodzie licencji..."
				/>
				<select
					className="form-select"
					style={{ width: 'auto' }}
					value={userIdFilter}
					onChange={(e) => setUserIdFilter(e.target.value)}
				>
					<option value="">Wszyscy użytkownicy</option>
					{users.map((u) => (
						<option key={u.id} value={u.id}>
							#{u.id} {u.login}
						</option>
					))}
				</select>
				<select
					className="form-select"
					style={{ width: 'auto' }}
					value={statusFilter}
					onChange={(e) => setStatusFilter(e.target.value)}
				>
					<option value="all">Wszystkie statusy</option>
					<option value="free">Wolna</option>
					<option value="occupied">Zajęta</option>
					<option value="needs_refresh">Wymaga odświeżenia</option>
				</select>
				<button type="submit" className="btn btn-secondary">
					Filtruj
				</button>
			</form>

			{loading ? (
				<Loader text="Ładowanie licencji..." />
			) : displayedLicenses.length === 0 ? (
				<div className="card">
					<p className="muted" style={{ margin: 0 }}>Brak licencji spełniających kryteria.</p>
				</div>
			) : (
				<div className="table-wrap">
					<table className="data-table">
						<thead>
							<tr>
								<th>ID</th>
								<th>Kod licencji</th>
								<th>Właściciel</th>
								<th>Ważna do</th>
								<th>Urządzenie</th>
								<th>Status</th>
								<th>Akcje</th>
							</tr>
						</thead>
						<tbody>
							{displayedLicenses.map((lic) => {
								const owner = usersById[lic.user_id]
								return (
									<tr key={lic.id}>
										<td>#{lic.id}</td>
										<td><code>{lic.license_code}</code></td>
										<td>
											{owner ? (
												<Link to={`/admin/users/${owner.id}`}>{owner.login}</Link>
											) : `User #${lic.user_id}`}
										</td>
										<td>{formatLicenseExpiry(lic.expiry_date)}</td>
										<td>{lic.device || '—'}</td>
										<td><StatusBadge status={lic.computed_status} metaMap={LICENSE_STATUS_META} /></td>
										<td>
											<Link to={`/admin/licenses/${lic.id}`} className="btn btn-sm btn-secondary">
												Zarządzaj
											</Link>
										</td>
									</tr>
								)
							})}
						</tbody>
					</table>
				</div>
			)}
		</div>
	)
}
