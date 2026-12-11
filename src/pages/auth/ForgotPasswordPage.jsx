import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert } from '../../components/Alert'
import { FormField } from '../../components/FormField'
import { apiFetch } from '../../utils/api'
import { getErrorMessage } from '../../utils/formatters'

export function ForgotPasswordPage() {
	const [email, setEmail] = useState('')
	const [submitting, setSubmitting] = useState(false)
	const [successMsg, setSuccessMsg] = useState('')
	const [error, setError] = useState('')

	const handleSubmit = async (e) => {
		e.preventDefault()
		setError('')
		setSuccessMsg('')
		setSubmitting(true)
		try {
			const res = await apiFetch('/auth/password-reset/request', {
				method: 'POST',
				body: { email: email.trim() },
				auth: false,
			})
			setSuccessMsg(
				res?.message || 'Jeśli konto istnieje, wysłano instrukcję resetu hasła na adres e-mail.',
			)
		} catch (err) {
			setError(getErrorMessage(err))
		} finally {
			setSubmitting(false)
		}
	}

	return (
		<section className="section">
			<div className="container" style={{ maxWidth: 460 }}>
				<div className="card card-elevated">
					<h1 style={{ fontSize: '1.55rem' }}>Odzyskiwanie hasła</h1>
					<p className="muted" style={{ marginBottom: 18 }}>
						Podaj adres e-mail przypisany do konta. Otrzymasz token umożliwiający ustawienie nowego hasła.
					</p>

					<Alert variant="success">{successMsg}</Alert>
					<Alert variant="error">{error}</Alert>

					<form onSubmit={handleSubmit} className="form-stack">
						<FormField label="Adres e-mail" htmlFor="fp-email">
							<input
								id="fp-email"
								type="email"
								className="form-input"
								value={email}
								onChange={(e) => setEmail(e.target.value)}
								required
							/>
						</FormField>
						<button type="submit" className="btn btn-primary" disabled={submitting}>
							{submitting ? 'Wysyłanie...' : 'Wyślij instrukcję resetu'}
						</button>
					</form>

					<div style={{ marginTop: 16, display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
						<Link to="/reset-password">Mam już token resetu</Link>
						<Link to="/login">Powrót do logowania</Link>
					</div>
				</div>
			</div>
		</section>
	)
}
