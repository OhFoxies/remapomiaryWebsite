import { useCallback, useEffect, useState } from 'react'
import { Alert } from '../../components/Alert'
import { ConfirmModal } from '../../components/ConfirmModal'
import { FormField } from '../../components/FormField'
import { Loader } from '../../components/Loader'
import { apiFetch } from '../../utils/api'
import { formatDate, formatPrice, getErrorMessage } from '../../utils/formatters'

const EMPTY_FORM = {
	code: '',
	type: 'percent',
	value: '',
	max_usages: '10',
	expiry_date: '',
	is_active: true,
}

export function AdminDiscountsPage() {
	const [discounts, setDiscounts] = useState([])
	const [editingId, setEditingId] = useState(null)
	const [form, setForm] = useState(EMPTY_FORM)
	const [loading, setLoading] = useState(true)
	const [saving, setSaving] = useState(false)
	const [error, setError] = useState('')
	const [success, setSuccess] = useState('')
	const [confirmState, setConfirmState] = useState({
		open: false,
		targetLabel: '',
		action: null,
	})

	const loadDiscounts = useCallback(async () => {
		try {
			const data = await apiFetch('/admin/discounts', { params: { limit: 200 } })
			setDiscounts(Array.isArray(data) ? data : [])
		} catch (err) {
			setError(getErrorMessage(err))
		} finally {
			setLoading(false)
		}
	}, [])

	useEffect(() => {
		let active = true
		apiFetch('/admin/discounts', { params: { limit: 200 } })
			.then((data) => {
				if (active) setDiscounts(Array.isArray(data) ? data : [])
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

	const startEdit = (dc) => {
		setEditingId(dc.id)
		setForm({
			code: dc.code,
			type: dc.type,
			value: dc.type === 'fixed' ? (dc.value / 100).toFixed(2) : String(dc.value),
			max_usages: String(dc.max_usages),
			expiry_date: dc.expiry_date ? dc.expiry_date.slice(0, 10) : '',
			is_active: dc.is_active,
		})
	}

	const resetForm = () => {
		setEditingId(null)
		setForm(EMPTY_FORM)
	}

	const handleSubmit = async (e) => {
		e.preventDefault()
		setError('')
		setSuccess('')

		const rawVal = Number(String(form.value).replace(',', '.'))
		const valueInt = form.type === 'fixed' ? Math.round(rawVal * 100) : Math.round(rawVal)
		if (!Number.isFinite(valueInt) || valueInt <= 0) {
			setError('Wartość rabatu musi być większa od 0.')
			return
		}
		if (form.type === 'percent' && valueInt > 100) {
			setError('Rabat procentowy nie może przekraczać 100%.')
			return
		}

		const expiryIso = new Date(`${form.expiry_date}T23:59:59Z`).toISOString()

		setSaving(true)
		try {
			if (editingId) {
				await apiFetch(`/admin/discounts/${editingId}`, {
					method: 'PATCH',
					body: {
						type: form.type,
						value: valueInt,
						max_usages: Number(form.max_usages),
						expiry_date: expiryIso,
						is_active: form.is_active,
					},
				})
				setSuccess('Kod rabatowy został zaktualizowany.')
			} else {
				await apiFetch('/admin/discounts', {
					method: 'POST',
					body: {
						code: form.code.trim().toUpperCase(),
						type: form.type,
						value: valueInt,
						max_usages: Number(form.max_usages),
						expiry_date: expiryIso,
						is_active: form.is_active,
					},
				})
				setSuccess('Utworzono nowy kod rabatowy.')
			}
			resetForm()
			await loadDiscounts()
		} catch (err) {
			setError(getErrorMessage(err))
		} finally {
			setSaving(false)
		}
	}

	const handleDeactivateConfirmed = async () => {
		if (!confirmState.action) return
		setSaving(true)
		try {
			await confirmState.action()
			setConfirmState({ open: false, targetLabel: '', action: null })
			await loadDiscounts()
		} catch (err) {
			setError(getErrorMessage(err))
		} finally {
			setSaving(false)
		}
	}

	return (
		<div className="form-stack" style={{ gap: 20 }}>
			<div className="page-header" style={{ marginBottom: 0 }}>
				<h1>Zarządzanie kodami rabatowymi</h1>
			</div>

			<Alert variant="success" onClose={() => setSuccess('')}>{success}</Alert>
			<Alert variant="error" onClose={() => setError('')}>{error}</Alert>

			<div className="grid grid-2" style={{ alignItems: 'start' }}>
				<form onSubmit={handleSubmit} className="card form-stack">
					<h2>{editingId ? `Edycja kodu #${editingId}` : 'Nowy kod rabatowy'}</h2>
					<FormField label="Kod rabatowy">
						<input
							className="form-input"
							value={form.code}
							onChange={(e) => setForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))}
							required
							disabled={Boolean(editingId)}
							placeholder="np. PROMO20"
						/>
					</FormField>
					<div className="grid grid-2">
						<FormField label="Typ rabatu">
							<select
								className="form-select"
								value={form.type}
								onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
							>
								<option value="percent">Procentowy (%)</option>
								<option value="fixed">Kwotowy (PLN)</option>
							</select>
						</FormField>
						<FormField label={form.type === 'percent' ? 'Wartość (%)' : 'Kwota rabatu (PLN)'}>
							<input
								type="number"
								step={form.type === 'fixed' ? '0.01' : '1'}
								min="1"
								className="form-input"
								value={form.value}
								onChange={(e) => setForm((p) => ({ ...p, value: e.target.value }))}
								required
							/>
						</FormField>
					</div>
					<div className="grid grid-2">
						<FormField label="Limit użyć">
							<input
								type="number"
								min="1"
								className="form-input"
								value={form.max_usages}
								onChange={(e) => setForm((p) => ({ ...p, max_usages: e.target.value }))}
								required
							/>
						</FormField>
						<FormField label="Data ważności">
							<input
								type="date"
								className="form-input"
								value={form.expiry_date}
								onChange={(e) => setForm((p) => ({ ...p, expiry_date: e.target.value }))}
								required
							/>
						</FormField>
					</div>
					<label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
						<input
							type="checkbox"
							checked={form.is_active}
							onChange={(e) => setForm((p) => ({ ...p, is_active: e.target.checked }))}
						/>
						Kod aktywny
					</label>
					<div className="row-actions">
						<button type="submit" className="btn btn-primary" disabled={saving}>
							{saving ? 'Zapisywanie...' : editingId ? 'Zapisz zmiany' : 'Dodaj kod'}
						</button>
						{editingId ? (
							<button type="button" className="btn btn-secondary" onClick={resetForm}>
								Anuluj edycję
							</button>
						) : null}
					</div>
				</form>

				<section className="form-stack">
					<h2 style={{ fontSize: '1.2rem' }}>Istniejące kody ({discounts.length})</h2>
					{loading ? (
						<Loader text="Ładowanie kodów rabatowych..." />
					) : discounts.length === 0 ? (
						<div className="card">
							<p className="muted" style={{ margin: 0 }}>Brak kodów rabatowych.</p>
						</div>
					) : (
						<div className="table-wrap">
							<table className="data-table">
								<thead>
									<tr>
										<th>Kod</th>
										<th>Rabat</th>
										<th>Użycia</th>
										<th>Wygasa</th>
										<th>Status</th>
										<th>Akcje</th>
									</tr>
								</thead>
								<tbody>
									{discounts.map((dc) => (
										<tr key={dc.id}>
											<td><code>{dc.code}</code></td>
											<td>
												{dc.type === 'percent' ? `${dc.value}%` : formatPrice(dc.value)}
											</td>
											<td>{dc.used_count} / {dc.max_usages}</td>
											<td>{formatDate(dc.expiry_date)}</td>
											<td>
												<span className={`badge ${dc.is_active ? 'badge-success' : 'badge-neutral'}`}>
													{dc.is_active ? 'Aktywny' : 'Nieaktywny'}
												</span>
											</td>
											<td>
												<div className="row-actions">
													<button
														type="button"
														className="btn btn-sm btn-secondary"
														onClick={() => startEdit(dc)}
													>
														Edytuj
													</button>
													{dc.is_active ? (
														<button
															type="button"
															className="btn btn-sm btn-danger"
															onClick={() =>
																setConfirmState({
																	open: true,
																	targetLabel: dc.code,
																	action: async () => {
																		await apiFetch(`/admin/discounts/${dc.id}/deactivate`, {
																			method: 'POST',
																		})
																		setSuccess(`Kod ${dc.code} został dezaktywowany.`)
																	},
																})
															}
														>
															Dezaktywuj
														</button>
													) : null}
												</div>
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					)}
				</section>
			</div>

			<ConfirmModal
				open={confirmState.open}
				title="Dezaktywacja kodu rabatowego"
				targetLabel={confirmState.targetLabel}
				consequence="Kod przestanie działać przy składaniu nowych zamówień. Wcześniej złożone zamówienia zachowają naliczony rabat."
				confirmText="Dezaktywuj kod"
				loading={saving}
				onConfirm={handleDeactivateConfirmed}
				onCancel={() => setConfirmState({ open: false, targetLabel: '', action: null })}
			/>
		</div>
	)
}
