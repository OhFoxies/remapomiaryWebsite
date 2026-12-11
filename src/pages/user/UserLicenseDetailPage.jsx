import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Alert } from '../../components/Alert'
import { Loader } from '../../components/Loader'
import { StatusBadge } from '../../components/StatusBadge'
import { apiFetch } from '../../utils/api'
import {
	formatDateTime,
	formatLicenseExpiry,
	getErrorMessage,
	LICENSE_STATUS_META,
} from '../../utils/formatters'

export function UserLicenseDetailPage() {

	const { id } = useParams()
	const [license, setLicense] = useState(null)
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')

	useEffect(() => {
		let active = true
		apiFetch(`/licenses/${id}`)
			.then((data) => {
				if (active) setLicense(data)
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

	if (loading) return <Loader text="Ładowanie szczegółów licencji..." />

	return (
		<div className="form-stack" style={{ gap: 18, maxWidth: 740 }}>
			<div className="row-actions">
				<Link to="/app" className="btn btn-sm btn-secondary">
					← Powrót do licencji
				</Link>
				<Link to="/app/shop" className="btn btn-sm btn-primary">
					Kup kolejne licencje
				</Link>
			</div>

			<Alert variant="error">{error}</Alert>

			{license ? (
				<div className="card form-stack">
					<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
						<h1 style={{ fontSize: '1.45rem', margin: 0 }}>Licencja #{license.id}</h1>
						<StatusBadge status={license.computed_status} metaMap={LICENSE_STATUS_META} />
					</div>

					<div className="card" style={{ background: 'var(--surface-muted)' }}>
						<div className="muted" style={{ fontSize: '0.84rem', marginBottom: 4 }}>
							Identyfikator licencji na koncie
						</div>
						<code style={{ fontSize: '1.15rem', fontWeight: 700 }}>{license.license_code}</code>
					</div>

					<div className="grid grid-2">
						<div>
							<div className="muted" style={{ fontSize: '0.85rem' }}>Ważność licencji</div>
							<strong>{formatLicenseExpiry(license.expiry_date)}</strong>
						</div>
						<div>
							<div className="muted" style={{ fontSize: '0.85rem' }}>Przypisane urządzenie</div>
							<strong>{license.device || 'Brak (licencja wolna)'}</strong>
						</div>
						<div>
							<div className="muted" style={{ fontSize: '0.85rem' }}>Data aktywacji na tablecie</div>
							<strong>{formatDateTime(license.activated_at)}</strong>
						</div>
						<div>
							<div className="muted" style={{ fontSize: '0.85rem' }}>Ostatnie odświeżenie online</div>
							<strong>{formatDateTime(license.last_refreshed_at || license.activated_at)}</strong>
						</div>
						<div>
							<div className="muted" style={{ fontSize: '0.85rem' }}>Wymagane odświeżenie do (co 30 dni)</div>
							<strong>{license.refresh_due_at ? formatDateTime(license.refresh_due_at) : 'Po aktywacji na tablecie'}</strong>
						</div>
						<div>
							<div className="muted" style={{ fontSize: '0.85rem' }}>Powiązane zamówienie</div>
							{license.order_id ? (
								<Link to={`/app/orders/${license.order_id}`}>
									<strong>Zamówienie #{license.order_id}</strong>
								</Link>
							) : (
								<strong>Przyznana ręcznie</strong>
							)}
						</div>
					</div>

					<Alert variant="info">
						Aktywacja odbywa się poprzez zalogowanie na tablecie z systemem Android w aplikacji
						RemaPomiary i wybranie wolnej licencji (1 licencja = 1 urządzenie). Aplikacja działa
						offline — połączenie z internetem jest wymagane raz na 30 dni w celu odświeżenia.
					</Alert>
				</div>
			) : null}
		</div>
	)
}
