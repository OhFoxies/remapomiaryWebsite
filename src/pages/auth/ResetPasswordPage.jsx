import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Alert } from '../../components/Alert'
import { FormField } from '../../components/FormField'
import { apiFetch } from '../../utils/api'
import { getErrorMessage } from '../../utils/formatters'

export function ResetPasswordPage() {
	const [searchParams] = useSearchParams()
	const [token, setToken] = useState(searchParams.get('token') || '')
	const [newPassword, setNewPassword] = useState('')
	const [confirmPassword, setConfirmPassword] = useState('')
	const [submitting, setSubmitting] = useState(false)
	const [successMsg, setSuccessMsg] = useState('')
	const [error, setError] = useState('')

	const handleSubmit = async (e) => {
		e.preventDefault()
		setError('')
		setSuccessMsg('')
		if (newPassword !== confirmPassword) {
			setError('Hasła nie są identyczne.')
			return
		}
		setSubmitting(true)
		try {
			const res = await apiFetch('/auth/password-reset/confirm', {
				method: 'POST',
				body: { token: token.trim(), new_password: newPassword },
				auth: false,
			})
			setSuccessMsg(res?.message || 'Hasło zostało zresetowane. Możesz się zalogować.')
			setNewPassword('')
			setConfirmPassword('')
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
					<h1 style={{ fontSize: '1.55rem' }}>Ustawienie nowego hasła</h1>
					<Alert variant="success">{successMsg}</Alert>
					<Alert variant="error">{error}</Alert>

					<form onSubmit={handleSubmit} className="form-stack">
						<FormField label="Token resetujący z wiadomości e-mail" htmlFor="rp-token">
							<input
								id="rp-token"
								type="text"
								className="form-input"
								value={token}
								onChange={(e) => setToken(e.target.value)}
								required
								minLength={10}
							/>
						</FormField>

						<FormField label="Nowe hasło (min. 8 znaków)" htmlFor="rp-password">
							<input
								id="rp-password"
								type="password"
								className="form-input"
								value={newPassword}
								onChange={(e) => setNewPassword(e.target.value)}
								required
								minLength={8}
							/>
						</FormField>

						<FormField label="Powtórz nowe hasło" htmlFor="rp-confirm">
							<input
								id="rp-confirm"
								type="password"
								className="form-input"
								value={confirmPassword}
								onChange={(e) => setConfirmPassword(e.target.value)}
								required
								minLength={8}
							/>
						</FormField>

						<button type="submit" className="btn btn-primary" disabled={submitting}>
							{submitting ? 'Zapisywanie...' : 'Zmień hasło'}
						</button>
					</form>

					<div style={{ marginTop: 16, fontSize: '0.9rem' }}>
						<Link to="/login">Przejdź do logowania</Link>
					</div>
				</div>
			</div>
		</section>
	)
}
