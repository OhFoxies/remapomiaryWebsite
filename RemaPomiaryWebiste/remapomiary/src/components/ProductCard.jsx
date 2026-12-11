import { formatPrice } from '../utils/formatters'

/** Wyświetla kartę pakietu licencyjnego z ceną i opisem. */
export function ProductCard({ product, actionSlot }) {
	return (
		<article className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16 }}>
			<div>
				<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, marginBottom: 8 }}>
					<h3 style={{ margin: 0 }}>{product.name}</h3>
					<span className="badge badge-info">
						{product.amount_of_licenses} {product.amount_of_licenses === 1 ? 'licencja' : 'licencji'}
					</span>
				</div>
				<p style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-heading)', marginBottom: 10 }}>
					{formatPrice(product.price)}
				</p>
				<p className="muted" style={{ fontSize: '0.94rem', margin: 0 }}>
					{product.description}
				</p>
			</div>
			{actionSlot ? <div>{actionSlot}</div> : null}
		</article>
	)
}
