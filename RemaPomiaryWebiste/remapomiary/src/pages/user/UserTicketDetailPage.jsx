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

export function UserTicketDetailPage() {
	const { id } = useParams()
	const [ticket, setTicket] = useState(null)
	const [reply, setReply] = useState('')
	const [loading, setLoading] = useState(true)
	const [sending, setSending] = useState(false)
	const [closing, setClosing] = useState(false)
	const [closeModalOpen, setCloseModalOpen] = useState(false)
	const [error, setError] = useState('')
	const [success, setSuccess] = useState('')

	const loadTicket = useCallback(async () => {
		try {
			const data = await apiFetch(`/tickets/${id}`)
			setTicket(data)
		} catch (err) {
			setError(getErrorMessage(err))
		} finally {
			setLoading(false)
		}
	}, [id])

	useEffect(() => {
		let active = true
		apiFetch(`/tickets/${id}`)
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

	const handleSendReply = async (e) => {
		e.preventDefault()
		if (!reply.trim()) return
		setError('')
		setSuccess('')
		setSending(true)
		try {
			await apiFetch(`/tickets/${id}/messages`, {
				method: 'POST',
				body: { content: reply.trim() },
			})
			setReply('')
			setSuccess('Wiadomość została wysłana.')
			await loadTicket()
		} catch (err) {
			setError(getErrorMessage(err))
		} finally {
			setSending(false)
		}
	}

	const handleClose = async () => {
		setClosing(true)
		setError('')
		try {
			const updated = await apiFetch(`/tickets/${id}/close`, { method: 'POST' })
			setTicket(updated)
			setCloseModalOpen(false)
			setSuccess('Zgłoszenie zostało zamknięte.')
		} catch (err) {
			setError(getErrorMessage(err))
		} finally {
			setClosing(false)
		}
	}

	if (loading) return <Loader text="Ładowanie wątku zgłoszenia..." />

	return (
		<div className="form-stack" style={{ gap: 18, maxWidth: 880 }}>
			<div className="row-actions" style={{ justifyContent: 'space-between' }}>
				<Link to="/app/tickets" className="btn btn-sm btn-secondary">
					← Wszystkie zgłoszenia
				</Link>
				{ticket && ticket.status !== 'closed' ? (
					<button
						type="button"
						className="btn btn-sm btn-secondary"
						onClick={() => setCloseModalOpen(true)}
					>
						Zamknij zgłoszenie
					</button>
				) : null}
			</div>

			<Alert variant="success" onClose={() => setSuccess('')}>{success}</Alert>
			<Alert variant="error" onClose={() => setError('')}>{error}</Alert>

			{ticket ? (
				<>
					<div className="card form-stack">
						<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
							<div>
								<div className="muted" style={{ fontSize: '0.86rem' }}>
									{ticket.ticket_number} • Utworzono: {formatDateTime(ticket.created_at)}
								</div>
								<h1 style={{ fontSize: '1.45rem', margin: 0 }}>{ticket.subject}</h1>
							</div>
							<div className="row-actions">
								<StatusBadge status={ticket.priority} metaMap={TICKET_PRIORITY_META} />
								<StatusBadge status={ticket.status} metaMap={TICKET_STATUS_META} />
							</div>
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
										{msg.author_role === 'admin' ? 'Obsługa RemaPomiary' : 'Ty'}
									</strong>
									<span>{formatDateTime(msg.created_at)}</span>
								</div>
								<div style={{ whiteSpace: 'pre-line' }}>{msg.content}</div>
							</div>
						))}
					</div>

					{ticket.status === 'closed' ? (
						<Alert variant="info">
							To zgłoszenie jest zamknięte. Jeśli potrzebujesz dalszej pomocy, utwórz nowe zgłoszenie.
						</Alert>
					) : (
						<form onSubmit={handleSendReply} className="card form-stack">
							<label htmlFor="tck-reply" className="form-label">
								Odpowiedz w zgłoszeniu
							</label>
							<textarea
								id="tck-reply"
								className="form-textarea"
								rows={4}
								value={reply}
								onChange={(e) => setReply(e.target.value)}
								required
								placeholder="Wpisz kolejną wiadomość..."
							/>
							<div>
								<button type="submit" className="btn btn-primary" disabled={sending}>
									{sending ? 'Wysyłanie...' : 'Wyślij wiadomość'}
								</button>
							</div>
						</form>
					)}
				</>
			) : null}

			<ConfirmModal
				open={closeModalOpen}
				title="Zamknięcie zgłoszenia"
				targetLabel={ticket ? `${ticket.ticket_number} — ${ticket.subject}` : ''}
				consequence="Po zamknięciu zgłoszenia nie będzie można dopisywać do niego kolejnych wiadomości."
				confirmText="Zamknij zgłoszenie"
				confirmVariant="primary"
				loading={closing}
				onConfirm={handleClose}
				onCancel={() => setCloseModalOpen(false)}
			/>
		</div>
	)
}
