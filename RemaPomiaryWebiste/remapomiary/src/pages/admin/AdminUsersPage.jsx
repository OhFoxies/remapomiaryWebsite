import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert } from '../../components/Alert'
import { Loader } from '../../components/Loader'
import { apiFetch } from '../../utils/api'
import { formatDate, getErrorMessage } from '../../utils/formatters'

export function AdminUsersPage() {
	const [users, setUsers] = useState([])
	const [search, setSearch] = useState('')
	const [roleFilter, setRoleFilter] = useState('')
	const [activeFilter, setActiveFilter] = useState('')
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')

	const loadUsers = useCallback(async () => {
		setLoading(true)
		setError('')
		try {
			const params = { limit: 200 }
			if (search.trim()) params.search = search.trim()
			if (roleFilter) params.role = roleFilter
			if (activeFilter !== '') params.is_active = activeFilter === 'true'
			const data = await apiFetch('/admin/users', { params })
			setUsers(Array.isArray(data) ? data : [])
		} catch (err) {
			setError(getErrorMessage(err))
		} finally {
			setLoading(false)
		}
	}, [search, roleFilter, activeFilter])

	useEffect(() => {
		let active = true
		const params = { limit: 200 }
		if (search.trim()) params.search = search.trim()
		if (roleFilter) params.role = roleFilter
		if (activeFilter !== '') params.is_active = activeFilter === 'true'
		apiFetch('/admin/users', { params })
			.then((data) => {
				if (active) setUsers(Array.isArray(data) ? data : [])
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
	}, [search, roleFilter, activeFilter])

	const handleSearchSubmit = (e) => {
		e.preventDefault()
		loadUsers()
	}

	return (
		<div className="form-stack" style={{ gap: 18 }}>
			<div className="page-header" style={{ marginBottom: 0 }}>
				<h1>Zarządzanie użytkownikami</h1>
			</div>

			<form onSubmit={handleSearchSubmit} className="toolbar">
				<input
					type="search"
					className="form-input"
					style={{ maxWidth: 320 }}
					value={search}
					onChange={(e) => setSearch(e.target.value)}
					placeholder="Szukaj po loginie, e-mailu, firmie lub NIP..."
				/>
				<select
					className="form-select"
					style={{ width: 'auto' }}
					value={roleFilter}
					onChange={(e) => setRoleFilter(e.target.value)}
				>
					<option value="">Wszystkie role</option>
					<option value="user">user</option>
					<option value="admin">admin</option>
				</select>
				<select
					className="form-select"
					style={{ width: 'auto' }}
					value={activeFilter}
					onChange={(e) => setActiveFilter(e.target.value)}
				>
					<option value="">Wszystkie statusy</option>
					<option value="true">Aktywne</option>
					<option value="false">Nieaktywne</option>
				</select>
				<button type="submit" className="btn btn-secondary">
					Szukaj
				</button>
			</form>

			<Alert variant="error">{error}</Alert>

			{loading ? (
				<Loader text="Wczytywanie użytkowników..." />
			) : users.length === 0 ? (
				<div className="card">
					<p className="muted" style={{ margin: 0 }}>
						Nie znaleziono użytkowników spełniających kryteria.
					</p>
				</div>
			) : (
				<div className="table-wrap">
					<table className="data-table">
						<thead>
							<tr>
								<th>ID</th>
								<th>Login</th>
								<th>E-mail</th>
								<th>Firma (NIP)</th>
								<th>Rola</th>
								<th>Status</th>
								<th>Rejestracja</th>
								<th>Akcje</th>
							</tr>
						</thead>
						<tbody>
							{users.map((u) => (
								<tr key={u.id}>
									<td>#{u.id}</td>
									<td><strong>{u.login}</strong></td>
									<td>{u.email}</td>
									<td>
										{u.company ? (
											<Link to={`/admin/companies/${u.company.id}`}>
												{u.company.company_name} ({u.company.nip})
											</Link>
										) : '—'}
									</td>
									<td>
										<span className={`badge ${u.role === 'admin' ? 'badge-info' : 'badge-neutral'}`}>
											{u.role}
										</span>
									</td>
									<td>
										<span className={`badge ${u.is_active ? 'badge-success' : 'badge-danger'}`}>
											{u.is_active ? 'Aktywny' : 'Nieaktywny'}
										</span>
									</td>
									<td>{formatDate(u.created_at)}</td>
									<td>
										<Link to={`/admin/users/${u.id}`} className="btn btn-sm btn-secondary">
											Szczegóły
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
