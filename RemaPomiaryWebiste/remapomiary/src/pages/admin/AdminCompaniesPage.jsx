import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert } from '../../components/Alert'
import { Loader } from '../../components/Loader'
import { apiFetch } from '../../utils/api'
import { getErrorMessage } from '../../utils/formatters'

export function AdminCompaniesPage() {
	const [companies, setCompanies] = useState([])
	const [search, setSearch] = useState('')
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')

	const loadCompanies = useCallback(async () => {
		setLoading(true)
		setError('')
		try {
			const params = { limit: 200 }
			if (search.trim()) params.search = search.trim()
			const data = await apiFetch('/admin/companies', { params })
			setCompanies(Array.isArray(data) ? data : [])
		} catch (err) {
			setError(getErrorMessage(err))
		} finally {
			setLoading(false)
		}
	}, [search])

	useEffect(() => {
		let active = true
		const params = { limit: 200 }
		if (search.trim()) params.search = search.trim()
		apiFetch('/admin/companies', { params })
			.then((data) => {
				if (active) setCompanies(Array.isArray(data) ? data : [])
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
	}, [search])

	return (
		<div className="form-stack" style={{ gap: 18 }}>
			<div className="page-header" style={{ marginBottom: 0 }}>
				<h1>Zarządzanie firmami</h1>
			</div>

			<form
				onSubmit={(e) => {
					e.preventDefault()
					loadCompanies()
				}}
				className="toolbar"
			>
				<input
					type="search"
					className="form-input"
					style={{ maxWidth: 320 }}
					value={search}
					onChange={(e) => setSearch(e.target.value)}
					placeholder="Szukaj po nazwie firmy, NIP lub mieście..."
				/>
				<button type="submit" className="btn btn-secondary">
					Szukaj
				</button>
			</form>

			<Alert variant="error">{error}</Alert>

			{loading ? (
				<Loader text="Ładowanie firm..." />
			) : companies.length === 0 ? (
				<div className="card">
					<p className="muted" style={{ margin: 0 }}>Brak firm.</p>
				</div>
			) : (
				<div className="table-wrap">
					<table className="data-table">
						<thead>
							<tr>
								<th>ID</th>
								<th>Nazwa firmy</th>
								<th>NIP</th>
								<th>Adres</th>
								<th>Użytkownicy</th>
								<th>Akcje</th>
							</tr>
						</thead>
						<tbody>
							{companies.map((c) => (
								<tr key={c.id}>
									<td>#{c.id}</td>
									<td><strong>{c.company_name}</strong></td>
									<td><code>{c.nip}</code></td>
									<td>{c.street}, {c.postal_code} {c.city}</td>
									<td>{(c.users || []).length}</td>
									<td>
										<Link to={`/admin/companies/${c.id}`} className="btn btn-sm btn-secondary">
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
