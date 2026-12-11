import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Alert } from '../../components/Alert'
import { Loader } from '../../components/Loader'
import { apiFetch } from '../../utils/api'
import { formatPrice, getErrorMessage } from '../../utils/formatters'

export function UserShopPage() {

	const [searchParams] = useSearchParams()

	const [products, setProducts] = useState([])
	const [quantities, setQuantities] = useState({})
	const [discountInput, setDiscountInput] = useState('')
	const [discountPreview, setDiscountPreview] = useState(null)
	const [discountError, setDiscountError] = useState('')
	const [validatingDiscount, setValidatingDiscount] = useState(false)

	const [termsAccepted, setTermsAccepted] = useState(false)
	const [licenseAccepted, setLicenseAccepted] = useState(false)

	const [createdOrder, setCreatedOrder] = useState(null)

	const [loading, setLoading] = useState(true)
	const [submitting, setSubmitting] = useState(false)
	const [error, setError] = useState('')

	useEffect(() => {
		let active = true
		const preselectedId = Number(searchParams.get('product'))
		apiFetch('/products', { params: { limit: 100 }, auth: false })
			.then((data) => {
				if (!active) return
				const list = Array.isArray(data) ? data : []
				setProducts(list)

				if (preselectedId && list.some((p) => p.id === preselectedId)) {
					setQuantities({ [preselectedId]: 1 })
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
	}, [searchParams])

	const selectedItems = products
		.map((p) => ({ product: p, quantity: Number(quantities[p.id] || 0) }))
		.filter((item) => item.quantity > 0)

	const subtotalAmount = selectedItems.reduce(
		(sum, item) => sum + item.product.price * item.quantity,
		0,
	)
	const totalLicenses = selectedItems.reduce(
		(sum, item) => sum + item.product.amount_of_licenses * item.quantity,
		0,
	)

	const computedDiscountAmount = (() => {
		if (!discountPreview || subtotalAmount <= 0) return 0
		if (discountPreview.type === 'fixed') {
			return Math.min(discountPreview.value, subtotalAmount)
		}
		if (discountPreview.type === 'percent') {
			return Math.min(Math.floor((subtotalAmount * discountPreview.value) / 100), subtotalAmount)
		}
		return 0
	})()

	const finalTotal = Math.max(0, subtotalAmount - computedDiscountAmount)

	const setQty = (productId, nextQty) => {
		const safeQty = Math.max(0, Math.min(1000, Number(nextQty) || 0))
		setQuantities((prev) => ({ ...prev, [productId]: safeQty }))
	}

	const handleValidateDiscount = async () => {
		setDiscountError('')
		setDiscountPreview(null)
		if (!discountInput.trim()) {
			setDiscountError('Wpisz kod rabatowy.')
			return
		}
		setValidatingDiscount(true)
		try {
			const res = await apiFetch('/discounts/validate', {
				method: 'POST',
				body: {
					code: discountInput.trim(),
					subtotal_amount: subtotalAmount,
				},
			})
			setDiscountPreview(res)
		} catch (err) {
			setDiscountError(getErrorMessage(err))
		} finally {
			setValidatingDiscount(false)
		}
	}

	const handlePlaceOrder = async () => {
		setError('')
		if (selectedItems.length === 0) {
			setError('Wybierz co najmniej jeden pakiet licencyjny.')
			return
		}
		if (!termsAccepted || !licenseAccepted) {
			setError('Aby złożyć zamówienie, zaakceptuj Regulamin oraz Umowę licencyjną.')
			return
		}
		setSubmitting(true)
		try {
			const order = await apiFetch('/orders', {
				method: 'POST',
				body: {
					items: selectedItems.map((i) => ({
						product_id: i.product.id,
						quantity: i.quantity,
					})),
					discount_code: discountPreview ? discountPreview.code : discountInput.trim() || null,
					terms_accepted: termsAccepted,
					license_agreement_accepted: licenseAccepted,
				},
			})
			setCreatedOrder(order)
			setQuantities({})
			setDiscountInput('')
			setDiscountPreview(null)
			setTermsAccepted(false)
			setLicenseAccepted(false)
		} catch (err) {
			setError(getErrorMessage(err))
		} finally {
			setSubmitting(false)
		}
	}

	if (loading) return <Loader text="Pobieranie oferty pakietów..." />

	if (createdOrder) {
		const td = createdOrder.transfer_details
		return (
			<div className="form-stack" style={{ gap: 20, maxWidth: 760 }}>
				<div className="card card-elevated form-stack">
					<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
						<h1 style={{ fontSize: '1.55rem', margin: 0 }}>
							Zamówienie #{createdOrder.id} złożone — oczekuje na płatność
						</h1>
						<span className="badge badge-warning">Oczekuje na płatność</span>
					</div>

					<Alert variant="success">
						Zamówienie zostało zapisane, a dane do przelewu tradycyjnego wysłaliśmy również na
						Twój adres e-mail. Po zaksięgowaniu wpłaty przez administratora licencje pojawią się
						automatycznie w zakładce <strong>Licencje</strong>.
					</Alert>

					<div className="grid grid-3">
						<div>
							<div className="muted" style={{ fontSize: '0.84rem' }}>Liczba dożywotnich licencji</div>
							<strong>{createdOrder.total_licenses}</strong>
						</div>
						<div>
							<div className="muted" style={{ fontSize: '0.84rem' }}>Kwota do zapłaty</div>
							<strong style={{ fontSize: '1.15rem' }}>{formatPrice(createdOrder.order_total)}</strong>
						</div>
						<div>
							<div className="muted" style={{ fontSize: '0.84rem' }}>Tytuł przelewu</div>
							<code>{td?.transfer_reference || createdOrder.transfer_reference}</code>
						</div>
					</div>

					{td ? (
						<div className="card" style={{ borderColor: 'var(--primary-border)', background: 'var(--primary-soft)' }}>
							<h2 style={{ fontSize: '1.15rem', marginBottom: 10 }}>Dane do przelewu tradycyjnego</h2>
							<div className="grid grid-2">
								<div>
									<div className="muted" style={{ fontSize: '0.84rem' }}>Odbiorca</div>
									<strong>{td.account_name}</strong>
								</div>
								<div>
									<div className="muted" style={{ fontSize: '0.84rem' }}>Bank</div>
									<strong>{td.bank_name}</strong>
								</div>
								<div>
									<div className="muted" style={{ fontSize: '0.84rem' }}>Numer konta</div>
									<code>{td.account_number}</code>
								</div>
								<div>
									<div className="muted" style={{ fontSize: '0.84rem' }}>Tytuł przelewu</div>
									<code>{td.transfer_reference}</code>
								</div>
								<div>
									<div className="muted" style={{ fontSize: '0.84rem' }}>Kwota</div>
									<strong>{formatPrice(td.amount)}</strong>
								</div>
							</div>
							<p className="muted" style={{ marginTop: 10, marginBottom: 0, fontSize: '0.9rem' }}>
								{td.instructions}
							</p>
						</div>
					) : null}

					<div className="row-actions">
						<Link to={`/app/orders/${createdOrder.id}`} className="btn btn-primary">
							Zobacz szczegóły zamówienia
						</Link>
						<Link to="/app/orders" className="btn btn-secondary">
							Przejdź do listy zamówień
						</Link>
						<button
							type="button"
							className="btn btn-secondary"
							onClick={() => setCreatedOrder(null)}
						>
							Złóż kolejne zamówienie
						</button>
					</div>
				</div>
			</div>
		)
	}

	return (
		<div className="form-stack" style={{ gap: 20 }}>
			<div className="page-header" style={{ marginBottom: 0 }}>
				<div>
					<h1>Sklep licencji</h1>
					<p className="muted" style={{ margin: 0 }}>
						Wszystkie licencje są dożywotnie. Wybierz pakiety, opcjonalny kod rabatowy i złóż zamówienie.
					</p>
				</div>
			</div>

			<Alert variant="error">{error}</Alert>

			{products.length === 0 ? (
				<div className="card">
					<p className="muted" style={{ margin: 0 }}>
						Brak dostępnych produktów licencyjnych do zamówienia.
					</p>
				</div>
			) : (
				<div className="grid grid-2" style={{ alignItems: 'start' }}>
					<div className="form-stack">
						{products.map((product) => {
							const qty = Number(quantities[product.id] || 0)
							return (
								<div key={product.id} className="card">
									<div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' }}>
										<div>
											<h3 style={{ marginBottom: 4 }}>{product.name}</h3>
											<p className="muted" style={{ fontSize: '0.92rem', marginBottom: 8 }}>
												{product.description}
											</p>
											<div style={{ fontSize: '0.92rem' }}>
												<strong>{formatPrice(product.price)}</strong> •{' '}
												<span className="muted">
													{product.amount_of_licenses} dożywotnich licencji w pakiecie
												</span>
											</div>
										</div>

										<div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
											<button
												type="button"
												className="btn btn-sm btn-secondary"
												onClick={() => setQty(product.id, qty - 1)}
												disabled={qty <= 0}
												aria-label={`Zmniejsz ilość ${product.name}`}
											>
												−
											</button>
											<input
												type="number"
												min={0}
												max={1000}
												className="form-input"
												style={{ width: 72, textAlign: 'center' }}
												value={qty}
												onChange={(e) => setQty(product.id, e.target.value)}
												aria-label={`Ilość pakietów ${product.name}`}
											/>
											<button
												type="button"
												className="btn btn-sm btn-secondary"
												onClick={() => setQty(product.id, qty + 1)}
												aria-label={`Zwiększ ilość ${product.name}`}
											>
												+
											</button>
										</div>
									</div>
								</div>
							)
						})}
					</div>

					<aside className="card card-elevated form-stack">
						<h2 style={{ fontSize: '1.25rem' }}>Podsumowanie zamówienia</h2>

						{selectedItems.length === 0 ? (
							<p className="muted">Nie wybrano jeszcze żadnych pakietów.</p>
						) : (
							<div className="form-stack" style={{ gap: 8 }}>
								{selectedItems.map(({ product, quantity }) => (
									<div
										key={product.id}
										style={{
											display: 'flex',
											justifyContent: 'space-between',
											fontSize: '0.94rem',
										}}
									>
										<span>
											{quantity} × {product.name} ({quantity * product.amount_of_licenses} lic.)
										</span>
										<strong>{formatPrice(product.price * quantity)}</strong>
									</div>
								))}
							</div>
						)}

						<hr style={{ border: 'none', borderTop: '1px solid var(--border)' }} />

						<div className="form-stack" style={{ gap: 8 }}>
							<label htmlFor="shop-discount" className="form-label">
								Kod rabatowy (opcjonalnie)
							</label>
							<div className="row-actions">
								<input
									id="shop-discount"
									type="text"
									className="form-input"
									style={{ flex: 1 }}
									value={discountInput}
									onChange={(e) => {
										setDiscountInput(e.target.value)
										setDiscountPreview(null)
										setDiscountError('')
									}}
									placeholder="np. PROMO20"
								/>
								<button
									type="button"
									className="btn btn-secondary"
									onClick={handleValidateDiscount}
									disabled={validatingDiscount || subtotalAmount <= 0}
								>
									{validatingDiscount ? 'Sprawdzanie...' : 'Zastosuj'}
								</button>
							</div>
							{discountError ? <span className="form-error">{discountError}</span> : null}
							{discountPreview ? (
								<span style={{ color: 'var(--success)', fontSize: '0.88rem' }}>
									Kod <strong>{discountPreview.code}</strong> aktywny!
								</span>
							) : null}
						</div>

						<hr style={{ border: 'none', borderTop: '1px solid var(--border)' }} />

						<div className="form-stack" style={{ gap: 6, fontSize: '0.95rem' }}>
							<div style={{ display: 'flex', justifyContent: 'space-between' }}>
								<span className="muted">Łączna liczba licencji:</span>
								<strong>{totalLicenses}</strong>
							</div>
							<div style={{ display: 'flex', justifyContent: 'space-between' }}>
								<span className="muted">Wartość przed rabatem:</span>
								<span>{formatPrice(subtotalAmount)}</span>
							</div>
							{computedDiscountAmount > 0 ? (
								<div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--success)' }}>
									<span>Rabat:</span>
									<strong>−{formatPrice(computedDiscountAmount)}</strong>
								</div>
							) : null}
							<div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', marginTop: 6 }}>
								<strong>Do zapłaty:</strong>
								<strong>{formatPrice(finalTotal)}</strong>
							</div>
						</div>

						<label style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: '0.9rem' }}>
							<input
								type="checkbox"
								checked={licenseAccepted}
								onChange={(e) => setLicenseAccepted(e.target.checked)}
								style={{ marginTop: 3 }}
							/>
							<span>
								Akceptuję{' '}
								<Link to="/umowa-licencyjna" target="_blank" rel="noreferrer">
									Umowę licencyjną aplikacji RemaPomiary
								</Link>
								.
							</span>
						</label>

						<button
							type="button"
							className="btn btn-primary btn-lg"
							onClick={handlePlaceOrder}
							disabled={submitting || selectedItems.length === 0}
						>
							{submitting ? 'Składanie zamówienia...' : 'Złóż zamówienie'}
						</button>
					</aside>
				</div>
			)}
		</div>
	)
}
