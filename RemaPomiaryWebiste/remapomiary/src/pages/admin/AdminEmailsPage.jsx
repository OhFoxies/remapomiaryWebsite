import { useCallback, useEffect, useState } from 'react'
import { Alert } from '../../components/Alert'
import { FormField } from '../../components/FormField'
import { Loader } from '../../components/Loader'
import { StatusBadge } from '../../components/StatusBadge'
import { apiFetch } from '../../utils/api'
import {
	EMAIL_STATUS_META,
	formatDateTime,
	getErrorMessage,
} from '../../utils/formatters'

export function AdminEmailsPage() {
	const [logs, setLogs] = useState([])
	const [statusFilter, setStatusFilter] = useState('')
	const [loading, setLoading] = useState(true)
	const [retryingId, setRetryingId] = useState(null)
	const [sending, setSending] = useState(false)
	const [error, setError] = useState('')
	const [success, setSuccess] = useState('')

	const [sendForm, setSendForm] = useState({
		email: '',
		subject: '',
		message: '',
	})

	const loadLogs = useCallback(async () => {
		setLoading(true)
		setError('')
		try {
			const params = { limit: 100 }
			if (statusFilter) params.status = statusFilter
			const data = await apiFetch('/admin/emails/logs', { params })
			setLogs(Array.isArray(data) ? data : [])
		} catch (err) {
			setError(getErrorMessage(err))
		} finally {
			setLoading(false)
		}
	}, [statusFilter])

	useEffect(() => {
		let active = true
		const params = { limit: 100 }
		if (statusFilter) params.status = statusFilter
		apiFetch('/admin/emails/logs', { params })
			.then((data) => {
				if (active) setLogs(Array.isArray(data) ? data : [])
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
	}, [statusFilter])

	const handleRetry = async (logId) => {
		setRetryingId(logId)
		setError('')
		setSuccess('')
		try {
			const updated = await apiFetch(`/admin/emails/logs/${logId}/retry`, {
				method: 'POST',
			})
			setSuccess(`Ponowiono wysyłkę #${logId} (status: ${updated.status}).`)
			await loadLogs()
		} catch (err) {
			setError(getErrorMessage(err))
		} finally {
			setRetryingId(null)
		}
	}

	const handleManualSend = async (e) => {
		e.preventDefault()
		setSending(true)
		setError('')
		setSuccess('')
		try {
			const res = await apiFetch('/admin/emails/send', {
				method: 'POST',
				body: {
					email: sendForm.email.trim(),
					subject: sendForm.subject.trim(),
					message: sendForm.message.trim(),
				},
			})
			setSendForm({ email: '', subject: '', message: '' })
			setSuccess(`Wiadomość zarejestrowana (status: ${res.status}).`)
			await loadLogs()
		} catch (err) {
			setError(getErrorMessage(err))
		} finally {
			setSending(false)
		}
	}

	return (
		<div className="form-stack" style={{ gap: 20 }}>
			<div className="page-header" style={{ marginBottom: 0 }}>
				<h1>Dziennik wysyłki e-maili</h1>
			</div>

			<Alert variant="success" onClose={() => setSuccess('')}>{success}</Alert>
			<Alert variant="error" onClose={() => setError('')}>{error}</Alert>

			<form onSubmit={handleManualSend} className="card form-stack">
				<h2 style={{ fontSize: '1.15rem' }}>Wyślij wiadomość ręcznie</h2>
				<div className="grid grid-2">
					<FormField label="Adresat (e-mail)">
						<input
							type="email"
							className="form-input"
							value={sendForm.email}
							onChange={(e) => setSendForm((p) => ({ ...p, email: e.target.value }))}
							required
						/>
					</FormField>
					<FormField label="Temat">
						<input
							className="form-input"
							value={sendForm.subject}
							onChange={(e) => setSendForm((p) => ({ ...p, subject: e.target.value }))}
							required
						/>
					</FormField>
				</div>
				<FormField label="Treść wiadomości">
					<textarea
						className="form-textarea"
						rows={3}
						value={sendForm.message}
						onChange={(e) => setSendForm((p) => ({ ...p, message: e.target.value }))}
						required
					/>
				</FormField>
				<div>
					<button type="submit" className="btn btn-primary" disabled={sending}>
						{sending ? 'Wysyłanie...' : 'Wyślij e-mail'}
					</button>
				</div>
			</form>

			<div className="toolbar">
				<label className="form-label" style={{ margin: 0 }}>Filtruj status:</label>
				<select
					className="form-select"
					style={{ width: 'auto' }}
					value={statusFilter}
					onChange={(e) => setStatusFilter(e.target.value)}
				>
					<option value="">Wszystkie</option>
					<option value="sent">Wysłane</option>
					<option value="failed">Błędy</option>
					<option value="pending">Oczekujące</option>
				</select>
			</div>

			{loading ? (
				<Loader text="Ładowanie dziennika e-mail..." />
			) : logs.length === 0 ? (
				<div className="card">
					<p className="muted" style={{ margin: 0 }}>Brak wpisów w dzienniku.</p>
				</div>
			) : (
				<div className="table-wrap">
					<table className="data-table">
						<thead>
							<tr>
								<th>ID</th>
								<th>Odbiorca</th>
								<th>Typ</th>
								<th>Temat</th>
								<th>Próby</th>
								<th>Status</th>
								<th>Data</th>
								<th>Akcje</th>
							</tr>
						</thead>
						<tbody>
							{logs.map((log) => (
								<tr key={log.id}>
									<td>#{log.id}</td>
									<td>{log.recipient}</td>
									<td><code>{log.email_type}</code></td>
									<td>
										<div>{log.subject}</div>
										{log.error_message ? (
											<div style={{ fontSize: '0.8rem', color: 'var(--danger)' }}>
												{log.error_message}
											</div>
										) : null}
									</td>
									<td>{log.attempts}</td>
									<td><StatusBadge status={log.status} metaMap={EMAIL_STATUS_META} /></td>
									<td>{formatDateTime(log.sent_at || log.created_at)}</td>
									<td>
										{log.status !== 'sent' ? (
											<button
												type="button"
												className="btn btn-sm btn-secondary"
												disabled={retryingId === log.id}
												onClick={() => handleRetry(log.id)}
											>
												{retryingId === log.id ? 'Ponawianie...' : 'Ponów'}
											</button>
										) : '—'}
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
