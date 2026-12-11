import { Link } from 'react-router-dom'
import { formatDate, formatLicenseExpiry, LICENSE_STATUS_META } from '../utils/formatters'
import { StatusBadge } from './StatusBadge'

/** Wyświetla kartę pojedynczej licencji i jej status. */
export function LicenseCard({ license, detailHref }) {
	return (
		<article className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
			<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
				<code>{license.license_code}</code>
				<StatusBadge status={license.computed_status} metaMap={LICENSE_STATUS_META} />
			</div>
			<div style={{ fontSize: '0.9rem', display: 'grid', gap: 4 }}>
				<div>
					<span className="muted">Ważność licencji: </span>
					<strong>{formatLicenseExpiry(license.expiry_date)}</strong>
				</div>
				<div>
					<span className="muted">Urządzenie (1 licencja = 1 tablet): </span>
					<strong>{license.device || 'Brak (wolna do przypisania)'}</strong>
				</div>
				{license.refresh_due_at ? (
					<div>
						<span className="muted">Odświeżenie online do: </span>
						<strong>{formatDate(license.refresh_due_at)}</strong>
					</div>
				) : null}
			</div>
			{detailHref ? (
				<div style={{ marginTop: 4 }}>
					<Link to={detailHref} className="btn btn-sm btn-secondary">
						Szczegóły licencji
					</Link>
				</div>
			) : null}
		</article>
	)
}
