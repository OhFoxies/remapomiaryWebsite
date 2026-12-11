import { useCallback, useEffect, useState } from 'react'
import { Alert } from '../../components/Alert'
import { ConfirmModal } from '../../components/ConfirmModal'
import { FormField } from '../../components/FormField'
import { Loader } from '../../components/Loader'
import { apiFetch } from '../../utils/api'
import { formatDate, getErrorMessage } from '../../utils/formatters'

const EMPTY_FORM = {
	title: '',
	content: '',
	published_at: '',
	is_published: false,
}

export function AdminNewsPage() {
	const [items, setItems] = useState([])
	const [filterPublished, setFilterPublished] = useState('all')
	const [editingId, setEditingId] = useState(null)
	const [form, setForm] = useState(EMPTY_FORM)
	const [loading, setLoading] = useState(true)
	const [saving, setSaving] = useState(false)
	const [error, setError] = useState('')
	const [success, setSuccess] = useState('')
	const [confirmModal, setConfirmModal] = useState({
		open: false,
		title: '',
		targetLabel: '',
		consequence: '',
		confirmText: 'Potwierdź',
		variant: 'primary',
		action: null,
	})

	const loadNews = useCallback(async () => {
		try {
			const params = { limit: 200 }
			if (filterPublished === 'true') params.is_published = true
			if (filterPublished === 'false') params.is_published = false
			const data = await apiFetch('/admin/news', { params })
			setItems(Array.isArray(data) ? data : [])
		} catch (err) {
			setError(getErrorMessage(err))
		} finally {
			setLoading(false)
		}
	}, [filterPublished])

	useEffect(() => {
		let active = true
		const params = { limit: 200 }
		if (filterPublished === 'true') params.is_published = true
		if (filterPublished === 'false') params.is_published = false
		apiFetch('/admin/news', { params })
			.then((data) => {
				if (active) setItems(Array.isArray(data) ? data : [])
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
	}, [filterPublished])

	const startEdit = (item) => {
		setEditingId(item.id)
		setForm({
			title: item.title,
			content: item.content,
			published_at: item.published_at ? item.published_at.slice(0, 10) : '',
			is_published: item.is_published,
		})
	}

	const resetForm = () => {
		setEditingId(null)
		setForm(EMPTY_FORM)
	}

	const runConfirmed = async () => {
		if (!confirmModal.action) return
		setSaving(true)
		setError('')
		setSuccess('')
		try {
			await confirmModal.action()
			setConfirmModal((p) => ({ ...p, open: false, action: null }))
			await loadNews()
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

		const payload = {
			title: form.title.trim(),
			content: form.content.trim(),
			is_published: form.is_published,
		}
		if (form.published_at) {
			payload.published_at = new Date(`${form.published_at}T12:00:00Z`).toISOString()
		}

		const doSave = async () => {
			if (editingId) {
				await apiFetch(`/admin/news/${editingId}`, {
					method: 'PATCH',
					body: payload,
				})
				setSuccess('Wpis aktualizacji został zaktualizowany.')
			} else {
				await apiFetch('/admin/news', {
					method: 'POST',
					body: payload,
				})
				setSuccess('Dodano nową aktualizację aplikacji.')
			}
			resetForm()
		}

		if (form.is_published) {
			setConfirmModal({
				open: true,
				title: 'Publikacja aktualizacji aplikacji na stronie',
				targetLabel: payload.title,
				consequence:
					'Wpis będzie natychmiast widoczny na publicznej stronie głównej oraz w panelu użytkownika.',
				confirmText: 'Zapisz i opublikuj',
				variant: 'primary',
				action: doSave,
			})
			return
		}

		setSaving(true)
		try {
			await doSave()
			await loadNews()
		} catch (err) {
			setError(getErrorMessage(err))
		} finally {
			setSaving(false)
		}
	}

	return (
		<div className="form-stack" style={{ gap: 20 }}>
			<div className="page-header" style={{ marginBottom: 0 }}>
				<div>
					<h1>Aktualizacje aplikacji</h1>
					<p className="muted" style={{ margin: 0 }}>
						Proste wpisy o nowościach i aktualizacjach aplikacji mobilnej (data, tytuł, opis).
					</p>
				</div>
			</div>

			<Alert variant="success" onClose={() => setSuccess('')}>{success}</Alert>
			<Alert variant="error" onClose={() => setError('')}>{error}</Alert>

			<div className="grid grid-2" style={{ alignItems: 'start' }}>
				<form onSubmit={handleSubmit} className="card form-stack">
					<h2>{editingId ? `Edycja wpisu #${editingId}` : 'Dodaj aktualizację aplikacji'}</h2>
					<FormField label="Tytuł aktualizacji" htmlFor="news-title">
						<input
							id="news-title"
							className="form-input"
							value={form.title}
							onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
							required
							minLength={2}
							placeholder="np. Aktualizacja aplikacji RemaPomiary 2.1"
						/>
					</FormField>
					<FormField
						label="Data publikacji (opcjonalnie)"
						htmlFor="news-date"
						hint="Jeśli puste, przy publikacji zostanie użyta bieżąca data."
					>
						<input
							id="news-date"
							type="date"
							className="form-input"
							value={form.published_at}
							onChange={(e) => setForm((p) => ({ ...p, published_at: e.target.value }))}
						/>
					</FormField>
					<FormField label="Opis zmian / treść aktualizacji" htmlFor="news-content">
						<textarea
							id="news-content"
							className="form-textarea"
							rows={7}
							value={form.content}
							onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))}
							required
							placeholder="Opisz nowości w aplikacji mobilnej..."
						/>
					</FormField>
					<label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
						<input
							type="checkbox"
							checked={form.is_published}
							onChange={(e) => setForm((p) => ({ ...p, is_published: e.target.checked }))}
						/>
						Opublikowany (widoczny publicznie)
					</label>
					<div className="row-actions">
						<button type="submit" className="btn btn-primary" disabled={saving}>
							{saving ? 'Zapisywanie...' : editingId ? 'Zapisz zmiany' : 'Dodaj wpis'}
						</button>
						{editingId ? (
							<button type="button" className="btn btn-secondary" onClick={resetForm}>
								Anuluj edycję
							</button>
						) : null}
					</div>
				</form>

				<section className="form-stack">
					<div className="toolbar" style={{ marginBottom: 4 }}>
						<h2 style={{ fontSize: '1.2rem', margin: 0, marginRight: 'auto' }}>
							Lista wpisów ({items.length})
						</h2>
						<select
							className="form-select"
							style={{ width: 'auto' }}
							value={filterPublished}
							onChange={(e) => setFilterPublished(e.target.value)}
						>
							<option value="all">Wszystkie</option>
							<option value="true">Opublikowane</option>
							<option value="false">Szkice / ukryte</option>
						</select>
					</div>

					{loading ? (
						<Loader text="Ładowanie aktualizacji aplikacji..." />
					) : items.length === 0 ? (
						<div className="card">
							<p className="muted" style={{ margin: 0 }}>Brak wpisów o aktualizacjach aplikacji.</p>
						</div>
					) : (
						items.map((item) => (
							<article key={item.id} className="card form-stack" style={{ gap: 8 }}>
								<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
									<span className="muted" style={{ fontSize: '0.84rem' }}>
										{formatDate(item.published_at || item.created_at)}
									</span>
									<span className={`badge ${item.is_published ? 'badge-success' : 'badge-neutral'}`}>
										{item.is_published ? 'Opublikowana' : 'Ukryta / szkic'}
									</span>
								</div>
								<h3 style={{ margin: 0 }}>{item.title}</h3>
								<p className="muted" style={{ margin: 0, whiteSpace: 'pre-line', fontSize: '0.92rem' }}>
									{item.content.length > 180 ? `${item.content.slice(0, 180)}...` : item.content}
								</p>
								<div className="row-actions">
									<button
										type="button"
										className="btn btn-sm btn-secondary"
										onClick={() => startEdit(item)}
									>
										Edytuj
									</button>
									{item.is_published ? (
										<button
											type="button"
											className="btn btn-sm btn-secondary"
											onClick={() =>
												setConfirmModal({
													open: true,
													title: 'Ukrycie aktualizacji aplikacji',
													targetLabel: item.title,
													consequence: 'Wpis zniknie ze strony publicznej oraz z panelu użytkownika.',
													confirmText: 'Ukryj wpis',
													variant: 'primary',
													action: async () => {
														await apiFetch(`/admin/news/${item.id}/unpublish`, { method: 'POST' })
														setSuccess('Wpis został ukryty.')
													},
												})
											}
										>
											Ukryj
										</button>
									) : (
										<button
											type="button"
											className="btn btn-sm btn-success"
											onClick={() =>
												setConfirmModal({
													open: true,
													title: 'Publikacja aktualizacji aplikacji',
													targetLabel: item.title,
													consequence: 'Wpis stanie się widoczny na stronie publicznej oraz w panelu użytkownika.',
													confirmText: 'Opublikuj',
													variant: 'success',
													action: async () => {
														await apiFetch(`/admin/news/${item.id}/publish`, { method: 'POST' })
														setSuccess('Wpis został opublikowany.')
													},
												})
											}
										>
											Opublikuj
										</button>
									)}
									<button
										type="button"
										className="btn btn-sm btn-danger"
										onClick={() =>
											setConfirmModal({
												open: true,
												title: 'Usunięcie aktualizacji aplikacji',
												targetLabel: item.title,
												consequence: 'Wpis zostanie trwale usunięty z bazy danych. Tej operacji nie można cofnąć.',
												confirmText: 'Usuń trwale',
												variant: 'danger',
												action: async () => {
													await apiFetch(`/admin/news/${item.id}`, { method: 'DELETE' })
													if (editingId === item.id) resetForm()
													setSuccess('Wpis został usunięty.')
												},
											})
										}
									>
										Usuń
									</button>
								</div>
							</article>
						))
					)}
				</section>
			</div>

			<ConfirmModal
				open={confirmModal.open}
				title={confirmModal.title}
				targetLabel={confirmModal.targetLabel}
				consequence={confirmModal.consequence}
				confirmText={confirmModal.confirmText}
				confirmVariant={confirmModal.variant}
				loading={saving}
				onConfirm={runConfirmed}
				onCancel={() => setConfirmModal((p) => ({ ...p, open: false, action: null }))}
			/>
		</div>
	)
}
