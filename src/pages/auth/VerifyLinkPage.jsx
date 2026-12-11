import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Alert } from '../../components/Alert'
import { Loader } from '../../components/Loader'
import { useAuth } from '../../hooks/useAuth'
import { apiFetch } from '../../utils/api'
import { getErrorMessage } from '../../utils/formatters'

const pendingVerifyRequests = new Map()

export function VerifyLinkPage() {
	const { linkToken } = useParams()
	const { acceptTokenPair } = useAuth()
	const navigate = useNavigate()

	const [status, setStatus] = useState('loading')
	const [message, setMessage] = useState('')

	useEffect(() => {
		let active = true
		if (!pendingVerifyRequests.has(linkToken)) {
			pendingVerifyRequests.set(
				linkToken,
				apiFetch(`/registration/verify/${encodeURIComponent(linkToken)}`, {
					method: 'GET',
					auth: false,
				}),
			)
		}

		pendingVerifyRequests
			.get(linkToken)
			.then(async (res) => {
				if (!active) return

				await acceptTokenPair(res.access_token, res.refresh_token)
				setStatus('success')
				setMessage(res.message || 'Konto zostało aktywowane.')
				setTimeout(() => {
					navigate('/app', { replace: true })
				}, 1200)
			})
			.catch((err) => {
				if (!active) return
				setStatus('error')
				setMessage(getErrorMessage(err, 'Link weryfikacyjny jest nieprawidłowy lub wygasł.'))
			})
		return () => {
			active = false
		}
	}, [linkToken, acceptTokenPair, navigate])

	return (
		<section className="section">
			<div className="container" style={{ maxWidth: 520 }}>
				<div className="card">
					<h1>Weryfikacja adresu e-mail</h1>
					{status === 'loading' ? <Loader text="Trwa aktywacja konta..." /> : null}
					{status === 'success' ? (
						<Alert variant="success">{message} Za chwilę nastąpi przekierowanie do panelu.</Alert>
					) : null}
					{status === 'error' ? (
						<>
							<Alert variant="error">{message}</Alert>
							<div className="row-actions">
								<Link to="/register" className="btn btn-primary">
									Rozpocznij rejestrację ponownie
								</Link>
								<Link to="/login" className="btn btn-secondary">
									Przejdź do logowania
								</Link>
							</div>
						</>
					) : null}
				</div>
			</div>
		</section>
	)
}
