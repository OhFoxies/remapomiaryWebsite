import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert } from '../../components/Alert'
import { FormField } from '../../components/FormField'
import { Loader } from '../../components/Loader'
import { StatusBadge } from '../../components/StatusBadge'
import { apiFetch } from '../../utils/api'
import {
	formatDateTime,
	getErrorMessage,
	TICKET_PRIORITY_META,
	TICKET_STATUS_META,
} from '../../utils/formatters'

export function UserTicketsPage() {
	const [tickets, setTickets] = useState([])
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')
	const [success, setSuccess] = useState('')

	const [subject, setSubject] = useState('')
	const [priority, setPriority] = useState('normal')
	const [initialContent, setInitialContent] = useState('')
	const [submitting, setSubmitting] = useState(false)

	const loadTickets = useCallback(async () => {
		try {
			const data = await apiFetch('/tickets', { params: { limit: 100 } })
			setTickets(Array.isArray(data) ? data : [])
		} catch (err) {
			setError(getErrorMessage(err))
		} finally {
			setLoading(false)
		}
	}, [])

	useEffect(() => {
		let active = true
		apiFetch('/tickets', { params: { limit: 100 } })
			.then((data) => {
				if (active) setTickets(Array.isArray(data) ? data : [])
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

	const handleCreate = async (e) => {
		e.preventDefault()
		setError('')
		setSuccess('')
		setSubmitting(true)
		try {
			const created = await apiFetch('/tickets', {
				method: 'POST',
				body: {
					subject: subject.trim(),
					initial_content: initialContent.trim(),
					priority,
				},
			})
			setSubject('')
			setInitialContent('')
			setPriority('normal')
			setSuccess(`Utworzono zgłoszenie ${created.ticket_number}.`)
			await loadTickets()
		} catch (err) {
			setError(getErrorMessage(err))
		} finally {
			setSubmitting(false)
		}
	}

	return (
		<div className="form-stack" style={{ gap: 20 }}>
			<div className="page-header" style={{ marginBottom: 0 }}>
				<h1>Pomoc techniczna — zgłoszenia</h1>
			</div>

			<Alert variant="success" onClose={() => setSuccess('')}>{success}</Alert>
			<Alert variant="error" onClose={() => setError('')}>{error}</Alert>

			<div className="grid grid-2" style={{ alignItems: 'start' }}>
				<form onSubmit={handleCreate} className="card form-stack">
					<h2>Nowe zgłoszenie</h2>
					<FormField label="Temat" htmlFor="tck-subject">
						<input
							id="tck-subject"
							className="form-input"
							value={subject}
							onChange={(e) => setSubject(e.target.value)}
							required
							minLength={3}
							placeholder="np. Pytanie dotyczące licencji"
						/>
					</FormField>
					<FormField label="Priorytet" htmlFor="tck-priority">
						<select
							id="tck-priority"
							className="form-select"
							value={priority}
							onChange={(e) => setPriority(e.target.value)}
						>
							<option value="low">Niski</option>
							<option value="normal">Normalny</option>
							<option value="high">Wysoki</option>
							<option value="urgent">Pilny</option>
						</select>
					</FormField>
					<FormField label="Treść zgłoszenia" htmlFor="tck-content">
						<textarea
							id="tck-content"
							className="form-textarea"
							rows={5}
							value={initialContent}
							onChange={(e) => setInitialContent(e.target.value)}
							required
							placeholder="Opisz swój problem lub pytanie..."
						/>
					</FormField>
					<button type="submit" className="btn btn-primary" disabled={submitting}>
						{submitting ? 'Wysyłanie...' : 'Wyślij zgłoszenie'}
					</button>
				</form>

				<section className="form-stack">
					<h2 style={{ fontSize: '1.2rem' }}>Moje zgłoszenia</h2>
					{loading ? (
						<Loader text="Ładowanie zgłoszeń..." />
					) : tickets.length === 0 ? (
						<div className="card">
							<p className="muted" style={{ margin: 0 }}>
								Nie masz jeszcze żadnych zgłoszeń.
							</p>
						</div>
					) : (
						tickets.map((t) => (
							<article key={t.id} className="card form-stack" style={{ gap: 8 }}>
								<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
									<strong>{t.ticket_number}</strong>
									<div className="row-actions">
										<StatusBadge status={t.priority} metaMap={TICKET_PRIORITY_META} />
										<StatusBadge status={t.status} metaMap={TICKET_STATUS_META} />
									</div>
								</div>
								<h3 style={{ fontSize: '1.05rem', margin: 0 }}>{t.subject}</h3>
								<div className="muted" style={{ fontSize: '0.84rem' }}>
									Ostatnia aktywność: {formatDateTime(t.updated_at)}
								</div>
								<div>
									<Link to={`/app/tickets/${t.id}`} className="btn btn-sm btn-secondary">
										Otwórz wątek
									</Link>
								</div>
							</article>
						))
					)}
				</section>
			</div>
		</div>
	)
}
