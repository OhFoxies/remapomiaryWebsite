import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert } from '../../components/Alert'
import { LicenseCard } from '../../components/LicenseCard'
import { Loader } from '../../components/Loader'
import { apiFetch } from '../../utils/api'
import { getErrorMessage } from '../../utils/formatters'

export function UserLicensesPage() {

	const [licenses, setLicenses] = useState([])
	const [statusFilter, setStatusFilter] = useState('all')
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')

	useEffect(() => {
		let active = true
		apiFetch('/licenses', { params: { limit: 200 } })
			.then((data) => {
				if (active) setLicenses(Array.isArray(data) ? data : [])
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

	const filtered =
		statusFilter === 'all'
			? licenses
			: licenses.filter((lic) => lic.computed_status === statusFilter)

	const freeCount = licenses.filter((l) => l.computed_status === 'free').length
	const occupiedCount = licenses.filter((l) => l.computed_status === 'occupied').length
	const needsRefreshCount = licenses.filter((l) => l.computed_status === 'needs_refresh').length

	return (
		<div className="form-stack" style={{ gap: 18 }}>
			<div className="page-header" style={{ marginBottom: 0 }}>
				<div>
					<h1>Moje licencje</h1>
					<p className="muted" style={{ margin: 0 }}>
						Licencje są dożywotnie (1 licencja = 1 tablet Android). Zaloguj się w aplikacji na
						tablecie i wybierz wolną licencję. Połączenie z internetem jest wymagane raz na 30 dni.
					</p>
				</div>
				<div className="row-actions">
					<Link to="/app/download" className="btn btn-secondary">
						Pobierz aplikację
					</Link>
					<Link to="/app/shop" className="btn btn-primary">
						Kup nowe licencje
					</Link>
				</div>
			</div>

			<div className="grid grid-4">
				<div className="card stat-card">
					<span className="stat-label">Wszystkie licencje</span>
					<span className="stat-value">{licenses.length}</span>
				</div>
				<div className="card stat-card">
					<span className="stat-label">Wolne</span>
					<span className="stat-value">{freeCount}</span>
				</div>
				<div className="card stat-card">
					<span className="stat-label">Zajęte (aktywne offline)</span>
					<span className="stat-value">{occupiedCount}</span>
				</div>
				<div className="card stat-card">
					<span className="stat-label">Wymaga odświeżenia</span>
					<span className="stat-value">{needsRefreshCount}</span>
				</div>
			</div>

			<div className="toolbar">
				<label htmlFor="lic-status-filter" className="form-label" style={{ margin: 0 }}>
					Filtruj status:
				</label>
				<select
					id="lic-status-filter"
					className="form-select"
					style={{ width: 'auto', minWidth: 200 }}
					value={statusFilter}
					onChange={(e) => setStatusFilter(e.target.value)}
				>
					<option value="all">Wszystkie ({licenses.length})</option>
					<option value="free">Wolna ({freeCount})</option>
					<option value="occupied">Zajęta ({occupiedCount})</option>
					<option value="needs_refresh">Wymaga odświeżenia ({needsRefreshCount})</option>
				</select>
			</div>

			<Alert variant="error">{error}</Alert>

			{loading ? (
				<Loader text="Pobieranie licencji..." />
			) : filtered.length === 0 ? (
				<div className="card">
					<p className="muted" style={{ margin: 0 }}>
						Brak licencji spełniających wybrane kryteria. Aby kupić pakiet, przejdź do zakładki{' '}
						<Link to="/app/shop">Sklep</Link>.
					</p>
				</div>
			) : (
				<div className="grid grid-3">
					{filtered.map((lic) => (
						<LicenseCard key={lic.id} license={lic} detailHref={`/app/licenses/${lic.id}`} />
					))}
				</div>
			)}
		</div>
	)
}
