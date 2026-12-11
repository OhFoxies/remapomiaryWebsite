import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Alert } from '../../components/Alert'
import { ConfirmModal } from '../../components/ConfirmModal'
import { Loader } from '../../components/Loader'
import { StatusBadge } from '../../components/StatusBadge'
import { apiFetch } from '../../utils/api'
import {
	formatDateTime,
	getErrorMessage,
	TICKET_PRIORITY_META,
	TICKET_STATUS_META,
} from '../../utils/formatters'

export function AdminTicketDetailPage() {
	const { id } = useParams()
	const [ticket, setTicket] = useState(null)
	const [reply, setReply] = useState('')
	const [loading, setLoading] = useState(true)
	const [sending, setSending] = useState(false)
	const [error, setError] = useState('')
	const [success, setSuccess] = useState('')
	const [confirmModal, setConfirmModal] = useState({
		open: false,
		title: '',
		consequence: '',
		confirmText: 'Potwierdź',
		action: null,
	})
	const [working, setWorking] = useState(false)

	const loadTicket = useCallback(async () => {
		try {
			const data = await apiFetch(`/admin/tickets/${id}`)
			setTicket(data)
		} catch (err) {
			setError(getErrorMessage(err))
		} finally {
			setLoading(false)
		}
	}, [id])

	useEffect(() => {
		let active = true
		apiFetch(`/admin/tickets/${id}`)
			.then((data) => {
				if (active) setTicket(data)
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

	const handleReply = async (e) => {
		e.preventDefault()
		if (!reply.trim()) return
		setSending(true)
		setError('')
		setSuccess('')
		try {
			await apiFetch(`/admin/tickets/${id}/messages`, {
				method: 'POST',
				body: { content: reply.trim() },
			})
			setReply('')
			setSuccess('Odpowiedź została wysłana.')
			await loadTicket()
		} catch (err) {
			setError(getErrorMessage(err))
		} finally {
			setSending(false)
		}
	}

	const handleStatusChange = async (newStatus) => {
		setError('')
		setSuccess('')
		try {
			const updated = await apiFetch(`/admin/tickets/${id}/status`, {
				method: 'PATCH',
				body: { status: newStatus },
			})
			setTicket(updated)
			setSuccess('Zmieniono status zgłoszenia.')
		} catch (err) {
			setError(getErrorMessage(err))
		}
	}

	const handlePriorityChange = async (newPriority) => {
		setError('')
		setSuccess('')
		try {
			const updated = await apiFetch(`/admin/tickets/${id}/priority`, {
				method: 'PATCH',
				body: { priority: newPriority },
			})
			setTicket(updated)
			setSuccess('Zmieniono priorytet zgłoszenia.')
		} catch (err) {
			setError(getErrorMessage(err))
		}
	}

	const runConfirmed = async () => {
		if (!confirmModal.action) return
		setWorking(true)
		try {
			await confirmModal.action()
			setConfirmModal((p) => ({ ...p, open: false, action: null }))
		} catch (err) {
			setError(getErrorMessage(err))
		} finally {
			setWorking(false)
		}
	}

	if (loading) return <Loader text="Ładowanie zgłoszenia..." />

	return (
		<div className="form-stack" style={{ gap: 18, maxWidth: 920 }}>
			<div className="row-actions" style={{ justifyContent: 'space-between' }}>
				<Link to="/admin/tickets" className="btn btn-sm btn-secondary">
					← Wszystkie zgłoszenia
				</Link>
				{ticket ? (
					ticket.status === 'closed' ? (
						<button
							type="button"
							className="btn btn-sm btn-primary"
							onClick={() =>
								setConfirmModal({
									open: true,
									title: 'Ponowne otwarcie zgłoszenia',
									consequence: 'Zgłoszenie otrzyma status open i użytkownik będzie mógł dopisywać wiadomości.',
									confirmText: 'Otwórz ponownie',
									action: async () => {
										const updated = await apiFetch(`/admin/tickets/${id}/reopen`, { method: 'POST' })
										setTicket(updated)
										setSuccess('Zgłoszenie zostało ponownie otwarte.')
									},
								})
							}
						>
							Otwórz ponownie
						</button>
					) : (
						<button
							type="button"
							className="btn btn-sm btn-danger"
							onClick={() =>
								setConfirmModal({
									open: true,
									title: 'Zamknięcie zgłoszenia',
									consequence: 'Wątek zostanie zamknięty, a użytkownik otrzyma powiadomienie e-mail.',
									confirmText: 'Zamknij zgłoszenie',
									action: async () => {
										const updated = await apiFetch(`/admin/tickets/${id}/close`, { method: 'POST' })
										setTicket(updated)
										setSuccess('Zgłoszenie zostało zamknięte.')
									},
								})
							}
						>
							Zamknij zgłoszenie
						</button>
					)
				) : null}
			</div>

			<Alert variant="success" onClose={() => setSuccess('')}>{success}</Alert>
			<Alert variant="error" onClose={() => setError('')}>{error}</Alert>

			{ticket ? (
				<>
					<div className="card form-stack">
						<div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
							<div>
								<div className="muted" style={{ fontSize: '0.86rem' }}>
									{ticket.ticket_number} • Użytkownik:{' '}
									<Link to={`/admin/users/${ticket.user_id}`}>User #{ticket.user_id}</Link>
								</div>
								<h1 style={{ fontSize: '1.45rem', margin: 0 }}>{ticket.subject}</h1>
							</div>
							<div className="row-actions">
								<StatusBadge status={ticket.priority} metaMap={TICKET_PRIORITY_META} />
								<StatusBadge status={ticket.status} metaMap={TICKET_STATUS_META} />
							</div>
						</div>

						<div className="row-actions">
							<label className="form-label" style={{ margin: 0 }}>Status:</label>
							<select
								className="form-select"
								style={{ width: 'auto' }}
								value={ticket.status}
								onChange={(e) => handleStatusChange(e.target.value)}
							>
								<option value="open">Otwarte</option>
								<option value="in_progress">W trakcie</option>
								<option value="waiting_for_user">Oczekuje na użytkownika</option>
								<option value="closed">Zamknięte</option>
							</select>

							<label className="form-label" style={{ margin: 0, marginLeft: 12 }}>Priorytet:</label>
							<select
								className="form-select"
								style={{ width: 'auto' }}
								value={ticket.priority}
								onChange={(e) => handlePriorityChange(e.target.value)}
							>
								<option value="low">Niski</option>
								<option value="normal">Normalny</option>
								<option value="high">Wysoki</option>
								<option value="urgent">Pilny</option>
							</select>
						</div>
					</div>

					<div className="chat-thread">
						{(ticket.messages || []).map((msg) => (
							<div
								key={msg.id}
								className={`chat-msg${msg.author_role === 'admin' ? ' chat-msg-admin' : ''}`}
							>
								<div className="chat-msg-meta">
									<strong>
										{msg.author_role === 'admin'
											? `Administrator (#${msg.author_id})`
											: `Klient (#${msg.author_id})`}
									</strong>
									<span>{formatDateTime(msg.created_at)}</span>
								</div>
								<div style={{ whiteSpace: 'pre-line' }}>{msg.content}</div>
							</div>
						))}
					</div>

					{ticket.status !== 'closed' ? (
						<form onSubmit={handleReply} className="card form-stack">
							<label htmlFor="adm-tck-reply" className="form-label">
								Odpowiedź administratora
							</label>
							<textarea
								id="adm-tck-reply"
								className="form-textarea"
								rows={4}
								value={reply}
								onChange={(e) => setReply(e.target.value)}
								required
								placeholder="Wpisz odpowiedź dla klienta..."
							/>
							<div>
								<button type="submit" className="btn btn-primary" disabled={sending}>
									{sending ? 'Wysyłanie...' : 'Wyślij odpowiedź'}
								</button>
							</div>
						</form>
					) : (
						<Alert variant="info">
							Zgłoszenie jest zamknięte. Otwórz je ponownie, aby dodać odpowiedź.
						</Alert>
					)}
				</>
			) : null}

			<ConfirmModal
				open={confirmModal.open}
				title={confirmModal.title}
				targetLabel={ticket ? `${ticket.ticket_number} — ${ticket.subject}` : ''}
				consequence={confirmModal.consequence}
				confirmText={confirmModal.confirmText}
				confirmVariant="primary"
				loading={working}
				onConfirm={runConfirmed}
				onCancel={() => setConfirmModal((p) => ({ ...p, open: false, action: null }))}
			/>
		</div>
	)
}
