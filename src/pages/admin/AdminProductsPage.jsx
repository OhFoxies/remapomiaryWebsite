import { useCallback, useEffect, useState } from 'react'
import { Alert } from '../../components/Alert'
import { ConfirmModal } from '../../components/ConfirmModal'
import { FormField } from '../../components/FormField'
import { Loader } from '../../components/Loader'
import { apiFetch } from '../../utils/api'
import { formatPrice, getErrorMessage } from '../../utils/formatters'

const EMPTY_FORM = {
	name: '',
	pricePln: '',
	amount_of_licenses: '1',
	description: '',
	is_active: true,
}

export function AdminProductsPage() {
	const [products, setProducts] = useState([])
	const [editingId, setEditingId] = useState(null)
	const [form, setForm] = useState(EMPTY_FORM)
	const [loading, setLoading] = useState(true)
	const [saving, setSaving] = useState(false)
	const [error, setError] = useState('')
	const [success, setSuccess] = useState('')
	const [confirmState, setConfirmState] = useState({
		open: false,
		title: '',
		targetLabel: '',
		consequence: '',
		variant: 'primary',
		action: null,
	})

	const loadProducts = useCallback(async () => {
		setError('')
		try {
			const data = await apiFetch('/admin/products', { params: { limit: 200 } })
			setProducts(Array.isArray(data) ? data : [])
		} catch (err) {
			setError(getErrorMessage(err))
		} finally {
			setLoading(false)
		}
	}, [])

	useEffect(() => {
		let active = true
		apiFetch('/admin/products', { params: { limit: 200 } })
			.then((data) => {
				if (active) setProducts(Array.isArray(data) ? data : [])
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

	const startEdit = (product) => {
		setEditingId(product.id)
		setForm({
			name: product.name,
			pricePln: (product.price / 100).toFixed(2),
			amount_of_licenses: String(product.amount_of_licenses),
			description: product.description,
			is_active: product.is_active,
		})
	}

	const resetForm = () => {
		setEditingId(null)
		setForm(EMPTY_FORM)
	}

	const executeConfirmed = async () => {
		if (!confirmState.action) return
		setSaving(true)
		setError('')
		setSuccess('')
		try {
			await confirmState.action()
			setConfirmState((p) => ({ ...p, open: false, action: null }))
			await loadProducts()
		} catch (err) {
			setError(getErrorMessage(err))
		} finally {
			setSaving(false)
		}
	}

	const handleSubmit = async (e) => {
		e.preventDefault()
		setError('')
		setSuccess('')
		const priceGrosze = Math.round(Number(String(form.pricePln).replace(',', '.')) * 100)
		if (!Number.isFinite(priceGrosze) || priceGrosze <= 0) {
			setError('Podaj poprawną cenę większą od 0.')
			return
		}
		const payload = {
			name: form.name.trim(),
			price: priceGrosze,
			amount_of_licenses: Number(form.amount_of_licenses),
			description: form.description.trim(),
			is_active: form.is_active,
		}

		if (editingId) {
			const original = products.find((p) => p.id === editingId)
			const saveEdit = async () => {
				await apiFetch(`/admin/products/${editingId}`, {
					method: 'PATCH',
					body: payload,
				})
				setSuccess('Produkt został zaktualizowany.')
				resetForm()
			}
			if (original && original.price !== priceGrosze) {
				setConfirmState({
					open: true,
					title: 'Potwierdź zmianę ceny produktu',
					targetLabel: original.name,
					consequence:
						'Nowa cena będzie obowiązywać wyłącznie dla nowych zamówień. Historyczne zamówienia zachowają cenę z momentu zakupu.',
					variant: 'primary',
					action: saveEdit,
				})
				return
			}
			setSaving(true)
			try {
				await saveEdit()
				await loadProducts()
			} catch (err) {
				setError(getErrorMessage(err))
			} finally {
				setSaving(false)
			}
		} else {
			setSaving(true)
			try {
				await apiFetch('/admin/products', {
					method: 'POST',
					body: payload,
				})
				setSuccess('Dodano nowy produkt licencyjny.')
				resetForm()
				await loadProducts()
			} catch (err) {
				setError(getErrorMessage(err))
			} finally {
				setSaving(false)
			}
		}
	}

	return (
		<div className="form-stack" style={{ gap: 20 }}>
			<div className="page-header" style={{ marginBottom: 0 }}>
				<h1>Zarządzanie produktami licencyjnymi</h1>
			</div>

			<Alert variant="success" onClose={() => setSuccess('')}>{success}</Alert>
			<Alert variant="error" onClose={() => setError('')}>{error}</Alert>

			<div className="grid grid-2" style={{ alignItems: 'start' }}>
				<form onSubmit={handleSubmit} className="card form-stack">
					<h2>{editingId ? `Edycja produktu #${editingId}` : 'Nowy pakiet licencyjny'}</h2>
					<FormField label="Nazwa pakietu">
						<input
							className="form-input"
							value={form.name}
							onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
							required
						/>
					</FormField>
					<div className="grid grid-2">
						<FormField label="Cena (PLN)">
							<input
								type="number"
								step="0.01"
								min="0.01"
								className="form-input"
								value={form.pricePln}
								onChange={(e) => setForm((p) => ({ ...p, pricePln: e.target.value }))}
								required
							/>
						</FormField>
						<FormField label="Liczba licencji w pakiecie">
							<input
								type="number"
								min="1"
								className="form-input"
								value={form.amount_of_licenses}
								onChange={(e) => setForm((p) => ({ ...p, amount_of_licenses: e.target.value }))}
								required
							/>
						</FormField>
					</div>
					<FormField label="Opis pakietu">
						<textarea
							className="form-textarea"
							rows={3}
							value={form.description}
							onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
							required
						/>
					</FormField>
					<label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
						<input
							type="checkbox"
							checked={form.is_active}
							onChange={(e) => setForm((p) => ({ ...p, is_active: e.target.checked }))}
						/>
						Produkt aktywny (widoczny w sklepie)
					</label>
					<div className="row-actions">
						<button type="submit" className="btn btn-primary" disabled={saving}>
							{saving ? 'Zapisywanie...' : editingId ? 'Zapisz zmiany' : 'Dodaj produkt'}
						</button>
						{editingId ? (
							<button type="button" className="btn btn-secondary" onClick={resetForm}>
								Anuluj edycję
							</button>
						) : null}
					</div>
				</form>

				<section className="form-stack">
					<h2 style={{ fontSize: '1.2rem' }}>Lista produktów ({products.length})</h2>
					{loading ? (
						<Loader text="Ładowanie produktów..." />
					) : (
						products.map((p) => (
							<div key={p.id} className="card form-stack" style={{ gap: 8 }}>
								<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
									<strong>{p.name}</strong>
									<span className={`badge ${p.is_active ? 'badge-success' : 'badge-neutral'}`}>
										{p.is_active ? 'Aktywny' : 'Nieaktywny'}
									</span>
								</div>
								<div style={{ fontSize: '0.94rem' }}>
									<strong>{formatPrice(p.price)}</strong> • {p.amount_of_licenses} licencji
								</div>
								<p className="muted" style={{ margin: 0, fontSize: '0.9rem' }}>{p.description}</p>
								<div className="row-actions">
									<button
										type="button"
										className="btn btn-sm btn-secondary"
										onClick={() => startEdit(p)}
									>
										Edytuj
									</button>
									{p.is_active ? (
										<button
											type="button"
											className="btn btn-sm btn-danger"
											onClick={() =>
												setConfirmState({
													open: true,
													title: 'Dezaktywacja produktu',
													targetLabel: p.name,
													consequence:
														'Produkt przestanie być dostępny na stronie głównej i w sklepie, ale historyczne zamówienia pozostaną bez zmian.',
													variant: 'danger',
													action: async () => {
														await apiFetch(`/admin/products/${p.id}/deactivate`, { method: 'POST' })
														setSuccess('Produkt został dezaktywowany.')
													},
												})
											}
										>
											Dezaktywuj
										</button>
									) : (
										<button
											type="button"
											className="btn btn-sm btn-success"
											onClick={() =>
												setConfirmState({
													open: true,
													title: 'Ponowna aktywacja produktu',
													targetLabel: p.name,
													consequence: 'Produkt ponownie pojawi się w sklepie i ofercie.',
													variant: 'primary',
													action: async () => {
														await apiFetch(`/admin/products/${p.id}`, {
															method: 'PATCH',
															body: { is_active: true },
														})
														setSuccess('Produkt został aktywowany.')
													},
												})
											}
										>
											Aktywuj
										</button>
									)}
								</div>
							</div>
						))
					)}
				</section>
			</div>

			<ConfirmModal
				open={confirmState.open}
				title={confirmState.title}
				targetLabel={confirmState.targetLabel}
				consequence={confirmState.consequence}
				confirmVariant={confirmState.variant}
				loading={saving}
				onConfirm={executeConfirmed}
				onCancel={() => setConfirmState((p) => ({ ...p, open: false, action: null }))}
			/>
		</div>
	)
}
