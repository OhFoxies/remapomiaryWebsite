import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Alert } from '../../components/Alert'
import { ConfirmModal } from '../../components/ConfirmModal'
import { FormField } from '../../components/FormField'
import { useAuth } from '../../hooks/useAuth'
import { apiFetch } from '../../utils/api'
import { getErrorMessage } from '../../utils/formatters'

export function UserProfilePage() {

	const { user, refreshUser, logoutAll } = useAuth()
	const navigate = useNavigate()

	const [profileForm, setProfileForm] = useState({
		login: user?.login || '',
		email: user?.email || '',
	})
	const [passwordForm, setPasswordForm] = useState({
		current_password: '',
		new_password: '',
		confirm_password: '',
	})

	const [savingProfile, setSavingProfile] = useState(false)
	const [savingPassword, setSavingPassword] = useState(false)
	const [logoutModalOpen, setLogoutModalOpen] = useState(false)
	const [loggingOutAll, setLoggingOutAll] = useState(false)

	const [message, setMessage] = useState('')
	const [error, setError] = useState('')

	const handleProfileSave = async (e) => {
		e.preventDefault()
		setError('')
		setMessage('')
		setSavingProfile(true)
		try {
			await apiFetch('/auth/me', {
				method: 'PATCH',
				body: {
					login: profileForm.login.trim(),
					email: profileForm.email.trim(),
				},
			})

			await refreshUser()
			setMessage('Dane konta zostały zaktualizowane.')
		} catch (err) {
			setError(getErrorMessage(err))
		} finally {
			setSavingProfile(false)
		}
	}

	const handlePasswordChange = async (e) => {
		e.preventDefault()
		setError('')
		setMessage('')
		if (passwordForm.new_password !== passwordForm.confirm_password) {
			setError('Nowe hasła nie są identyczne.')
			return
		}
		setSavingPassword(true)
		try {
			await apiFetch('/auth/change-password', {
				method: 'POST',
				body: {
					current_password: passwordForm.current_password,
					new_password: passwordForm.new_password,
				},
			})
			setPasswordForm({ current_password: '', new_password: '', confirm_password: '' })
			setMessage('Hasło zostało zmienione. Stare sesje odświeżania zostały unieważnione.')
		} catch (err) {
			setError(getErrorMessage(err))
		} finally {
			setSavingPassword(false)
		}
	}

	const handleLogoutAll = async () => {
		setLoggingOutAll(true)
		await logoutAll()
		setLoggingOutAll(false)
		setLogoutModalOpen(false)
		navigate('/login', { replace: true })
	}

	return (
		<div className="form-stack" style={{ gap: 20 }}>
			<div className="page-header" style={{ marginBottom: 0 }}>
				<h1>Moje dane</h1>
				<button
					type="button"
					className="btn btn-secondary"
					onClick={() => setLogoutModalOpen(true)}
				>
					Wyloguj wszystkie sesje
				</button>
			</div>

			<Alert variant="success" onClose={() => setMessage('')}>{message}</Alert>
			<Alert variant="error" onClose={() => setError('')}>{error}</Alert>

			<div className="grid grid-2" style={{ alignItems: 'start' }}>
				<form onSubmit={handleProfileSave} className="card form-stack">
					<h2>Dane konta</h2>
					<FormField label="Login" htmlFor="prof-login">
						<input
							id="prof-login"
							className="form-input"
							value={profileForm.login}
							onChange={(e) => setProfileForm((p) => ({ ...p, login: e.target.value }))}
							required
							minLength={3}
						/>
					</FormField>
					<FormField label="Adres e-mail" htmlFor="prof-email">
						<input
							id="prof-email"
							type="email"
							className="form-input"
							value={profileForm.email}
							onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
							required
						/>
					</FormField>
					<FormField label="Rola konta">
						<input className="form-input" value={user?.role || ''} disabled />
					</FormField>
					<button type="submit" className="btn btn-primary" disabled={savingProfile}>
						{savingProfile ? 'Zapisywanie...' : 'Zapisz dane konta'}
					</button>
				</form>

				<section className="card form-stack">
					<h2>Dane firmy</h2>
					<Alert variant="info">
						<strong>Informacja:</strong> Użytkownik nie może samodzielnie zmieniać danych firmy —
						edycji może dokonać wyłącznie administrator. W razie potrzeby aktualizacji danych firmy
						utwórz <Link to="/app/tickets">zgłoszenie w dziale Pomoc</Link>.
					</Alert>
					<div className="grid grid-2">
						<div>
							<div className="muted" style={{ fontSize: '0.84rem' }}>Nazwa firmy</div>
							<strong>{user?.company?.company_name || '—'}</strong>
						</div>
						<div>
							<div className="muted" style={{ fontSize: '0.84rem' }}>NIP</div>
							<code>{user?.company?.nip || '—'}</code>
						</div>
						<div>
							<div className="muted" style={{ fontSize: '0.84rem' }}>Ulica</div>
							<strong>{user?.company?.street || '—'}</strong>
						</div>
						<div>
							<div className="muted" style={{ fontSize: '0.84rem' }}>Miasto i kod pocztowy</div>
							<strong>
								{user?.company?.postal_code} {user?.company?.city}
							</strong>
						</div>
					</div>
				</section>
			</div>

			<form onSubmit={handlePasswordChange} className="card form-stack" style={{ maxWidth: 540 }}>
				<h2>Zmiana hasła</h2>
				<FormField label="Aktualne hasło" htmlFor="pwd-current">
					<input
						id="pwd-current"
						type="password"
						className="form-input"
						value={passwordForm.current_password}
						onChange={(e) => setPasswordForm((p) => ({ ...p, current_password: e.target.value }))}
						required
					/>
				</FormField>
				<FormField label="Nowe hasło (min. 8 znaków)" htmlFor="pwd-new">
					<input
						id="pwd-new"
						type="password"
						className="form-input"
						value={passwordForm.new_password}
						onChange={(e) => setPasswordForm((p) => ({ ...p, new_password: e.target.value }))}
						required
						minLength={8}
					/>
				</FormField>
				<FormField label="Powtórz nowe hasło" htmlFor="pwd-confirm">
					<input
						id="pwd-confirm"
						type="password"
						className="form-input"
						value={passwordForm.confirm_password}
						onChange={(e) => setPasswordForm((p) => ({ ...p, confirm_password: e.target.value }))}
						required
						minLength={8}
					/>
				</FormField>
				<button type="submit" className="btn btn-primary" disabled={savingPassword}>
					{savingPassword ? 'Zmiana hasła...' : 'Zmień hasło'}
				</button>
			</form>

			<ConfirmModal
				open={logoutModalOpen}
				title="Wylogowanie ze wszystkich sesji"
				targetLabel={user?.login}
				consequence="Wszystkie aktywne tokeny odświeżania zostaną unieważnione. Zostaniesz wylogowany na tym oraz innych urządzeniach."
				confirmText="Wyloguj wszędzie"
				loading={loggingOutAll}
				onConfirm={handleLogoutAll}
				onCancel={() => setLogoutModalOpen(false)}
			/>
		</div>
	)
}
