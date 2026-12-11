import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Alert } from '../../components/Alert'
import { FormField } from '../../components/FormField'
import { useAuth } from '../../hooks/useAuth'
import { getErrorMessage } from '../../utils/formatters'

export function LoginPage() {
	const { login } = useAuth()
	const navigate = useNavigate()
	const location = useLocation()

	const [identifier, setIdentifier] = useState('')
	const [password, setPassword] = useState('')
	const [submitting, setSubmitting] = useState(false)
	const [error, setError] = useState('')

	const handleSubmit = async (e) => {
		e.preventDefault()
		setError('')
		setSubmitting(true)
		try {
			const profile = await login(identifier.trim(), password)
			const from = location.state?.from?.pathname
			if (from) {
				navigate(from, { replace: true })
			} else {
				navigate(profile.role === 'admin' ? '/admin' : '/app', { replace: true })
			}
		} catch (err) {
			setError(getErrorMessage(err, 'Nie udało się zalogować.'))
		} finally {
			setSubmitting(false)
		}
	}

	return (
		<section className="section">
			<div className="container" style={{ maxWidth: 460 }}>
				<div className="card card-elevated">
					<h1 style={{ fontSize: '1.6rem', marginBottom: 6 }}>Logowanie do portalu</h1>
					<p className="muted" style={{ marginBottom: 20 }}>
						Zaloguj się za pomocą loginu lub adresu e-mail, aby zarządzać licencjami.
					</p>

					<Alert variant="error">{error}</Alert>

					<form onSubmit={handleSubmit} className="form-stack">
						<FormField label="Login lub e-mail" htmlFor="login-identifier">
							<input
								id="login-identifier"
								type="text"
								className="form-input"
								value={identifier}
								onChange={(e) => setIdentifier(e.target.value)}
								required
								minLength={3}
								autoComplete="username"
								placeholder="np. jan@firma.pl"
							/>
						</FormField>

						<FormField label="Hasło" htmlFor="login-password">
							<input
								id="login-password"
								type="password"
								className="form-input"
								value={password}
								onChange={(e) => setPassword(e.target.value)}
								required
								autoComplete="current-password"
							/>
						</FormField>

						<button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
							{submitting ? 'Logowanie...' : 'Zaloguj się'}
						</button>
					</form>

					<div style={{ marginTop: 18, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, fontSize: '0.9rem' }}>
						<Link to="/forgot-password">Nie pamiętasz hasła?</Link>
						<Link to="/register">Utwórz nowe konto</Link>
					</div>
				</div>
			</div>
		</section>
	)
}
