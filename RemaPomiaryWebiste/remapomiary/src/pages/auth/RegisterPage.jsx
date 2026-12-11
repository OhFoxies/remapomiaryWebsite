import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Alert } from '../../components/Alert'
import { FormField } from '../../components/FormField'
import { useAuth } from '../../hooks/useAuth'
import { apiFetch } from '../../utils/api'
import { getErrorMessage } from '../../utils/formatters'

export function RegisterPage() {

	const { acceptTokenPair } = useAuth()

	const navigate = useNavigate()

	const [step, setStep] = useState('form')

	const [registrationToken, setRegistrationToken] = useState('')
	const [infoMessage, setInfoMessage] = useState('')
	const [error, setError] = useState('')
	const [submitting, setSubmitting] = useState(false)

	const [form, setForm] = useState({
		login: '',
		email: '',
		password: '',
		confirmPassword: '',
		company_name: '',
		nip: '',
		street: '',
		city: '',
		postal_code: '',
	})

	const [code, setCode] = useState('')

	const handleChange = (field) => (e) => {
		setForm((prev) => ({ ...prev, [field]: e.target.value }))
	}

	const handleRegisterSubmit = async (e) => {

		e.preventDefault()
		setError('')

		if (form.password !== form.confirmPassword) {
			setError('Podane hasła nie są identyczne.')
			return
		}
		const nipDigits = form.nip.replace(/[\s-]+/g, '')
		if (!/^\d{10}$/.test(nipDigits)) {
			setError('NIP musi składać się z dokładnie 10 cyfr.')
			return
		}
		if (!/^\d{2}-\d{3}$/.test(form.postal_code.trim())) {
			setError('Kod pocztowy musi mieć format XX-XXX (np. 00-001).')
			return
		}

		setSubmitting(true)
		try {
			const res = await apiFetch('/registration/createAccount', {
				method: 'POST',
				auth: false,
				body: {
					login: form.login.trim(),
					email: form.email.trim(),
					password: form.password,
					company_name: form.company_name.trim(),
					nip: nipDigits,
					street: form.street.trim(),
					city: form.city.trim(),
					postal_code: form.postal_code.trim(),
					terms_accepted: true,
					license_agreement_accepted: true,
				},
			})
			setRegistrationToken(res.registration_token)
			setInfoMessage(res.message)
			setStep('verify')
		} catch (err) {
			setError(getErrorMessage(err, 'Nie udało się rozpocząć rejestracji.'))
		} finally {
			setSubmitting(false)
		}
	}

	const handleVerifyCodeSubmit = async (e) => {
		e.preventDefault()
		setError('')
		if (!/^\d{6}$/.test(code.trim())) {
			setError('Kod weryfikacyjny musi składać się z 6 cyfr.')
			return
		}

		setSubmitting(true)
		try {
			const res = await apiFetch('/registration/verify-code', {
				method: 'POST',
				auth: false,
				body: {
					token: registrationToken,
					code: code.trim(),
				},
			})
			await acceptTokenPair(res.access_token, res.refresh_token)
			navigate('/app', { replace: true })
		} catch (err) {
			setError(getErrorMessage(err, 'Nieprawidłowy kod weryfikacyjny.'))
		} finally {
			setSubmitting(false)
		}
	}

	return (
		<section className="section">
			<div className="container" style={{ maxWidth: 640 }}>
				<div className="card card-elevated">
					{step === 'form' ? (
						<>
							<h1 style={{ fontSize: '1.65rem', marginBottom: 6 }}>Rejestracja konta firmowego</h1>
							<p className="muted" style={{ marginBottom: 20 }}>
								Po wysłaniu formularza otrzymasz na e-mail 6-cyfrowy kod oraz link aktywacyjny.
							</p>

							<Alert variant="error">{error}</Alert>

							<form onSubmit={handleRegisterSubmit} className="form-stack">
								<div className="grid grid-2">
									<FormField label="Login" htmlFor="reg-login">
										<input
											id="reg-login"
											type="text"
											className="form-input"
											value={form.login}
											onChange={handleChange('login')}
											required
											minLength={3}
										/>
									</FormField>
									<FormField label="Adres e-mail" htmlFor="reg-email">
										<input
											id="reg-email"
											type="email"
											className="form-input"
											value={form.email}
											onChange={handleChange('email')}
											required
										/>
									</FormField>
								</div>

								<div className="grid grid-2">
									<FormField label="Hasło (min. 8 znaków)" htmlFor="reg-password">
										<input
											id="reg-password"
											type="password"
											className="form-input"
											value={form.password}
											onChange={handleChange('password')}
											required
											minLength={8}
										/>
									</FormField>
									<FormField label="Powtórz hasło" htmlFor="reg-password-confirm">
										<input
											id="reg-password-confirm"
											type="password"
											className="form-input"
											value={form.confirmPassword}
											onChange={handleChange('confirmPassword')}
											required
											minLength={8}
										/>
									</FormField>
								</div>

								<hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '6px 0' }} />
								<h2 style={{ fontSize: '1.1rem' }}>Dane firmy</h2>

								<div className="grid grid-2">
									<FormField label="Nazwa firmy" htmlFor="reg-company">
										<input
											id="reg-company"
											type="text"
											className="form-input"
											value={form.company_name}
											onChange={handleChange('company_name')}
											required
											minLength={2}
										/>
									</FormField>
									<FormField label="NIP (10 cyfr)" htmlFor="reg-nip">
										<input
											id="reg-nip"
											type="text"
											className="form-input"
											value={form.nip}
											onChange={handleChange('nip')}
											required
											placeholder="np. 5260250995"
										/>
									</FormField>
								</div>

								<FormField label="Ulica i numer" htmlFor="reg-street">
									<input
										id="reg-street"
										type="text"
										className="form-input"
										value={form.street}
										onChange={handleChange('street')}
										required
										minLength={2}
									/>
								</FormField>

								<div className="grid grid-2">
									<FormField label="Miasto" htmlFor="reg-city">
										<input
											id="reg-city"
											type="text"
											className="form-input"
											value={form.city}
											onChange={handleChange('city')}
											required
											minLength={2}
										/>
									</FormField>
									<FormField label="Kod pocztowy (XX-XXX)" htmlFor="reg-postal">
										<input
											id="reg-postal"
											type="text"
											className="form-input"
											value={form.postal_code}
											onChange={handleChange('postal_code')}
											required
											placeholder="00-001"
										/>
									</FormField>
								</div>

								<hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '6px 0' }} />

								<button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
									{submitting ? 'Wysyłanie rejestracji...' : 'Zarejestruj konto'}
								</button>
							</form>

							<p className="muted" style={{ marginTop: 16, fontSize: '0.9rem' }}>
								Masz już konto? <Link to="/login">Przejdź do logowania</Link>
							</p>
						</>
					) : (
						<>
							<h1 style={{ fontSize: '1.6rem', marginBottom: 8 }}>Aktywacja konta</h1>
							<Alert variant="info">{infoMessage}</Alert>
							<Alert variant="error">{error}</Alert>
							<p className="muted">
								Wpisz 6-cyfrowy kod wysłany na adres <strong>{form.email}</strong> lub kliknij
								przycisk aktywacyjny w wiadomości e-mail.
							</p>

							<form onSubmit={handleVerifyCodeSubmit} className="form-stack">
								<FormField label="6-cyfrowy kod weryfikacyjny" htmlFor="verify-code">
									<input
										id="verify-code"
										type="text"
										className="form-input"
										value={code}
										onChange={(e) => setCode(e.target.value)}
										required
										maxLength={6}
										pattern="\d{6}"
										placeholder="123456"
									/>
								</FormField>
								<div className="row-actions">
									<button type="submit" className="btn btn-primary" disabled={submitting}>
										{submitting ? 'Weryfikowanie...' : 'Potwierdź kod i aktywuj konto'}
									</button>
									<button
										type="button"
										className="btn btn-secondary"
										onClick={() => setStep('form')}
										disabled={submitting}
									>
										Wróć do formularza
									</button>
								</div>
							</form>
						</>
					)}
				</div>
			</div>
		</section>
	)
}
