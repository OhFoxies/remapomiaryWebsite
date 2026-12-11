import { useEffect, useState } from 'react'
import { Alert } from '../../components/Alert'
import { Loader } from '../../components/Loader'
import { apiFetch } from '../../utils/api'
import { formatDateTime, formatFileSize, getErrorMessage } from '../../utils/formatters'

export function UserDownloadPage() {
	const [info, setInfo] = useState(null)
	const [loading, setLoading] = useState(true)
	const [downloading, setDownloading] = useState(false)
	const [error, setError] = useState('')
	const [success, setSuccess] = useState('')

	useEffect(() => {
		let active = true
		apiFetch('/app/download/info')
			.then((data) => {
				if (active) setInfo(data)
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

	const handleDownload = async () => {
		setError('')
		setSuccess('')
		setDownloading(true)
		try {
			const blob = await apiFetch('/app/download', { responseType: 'blob' })
			const objectUrl = URL.createObjectURL(blob)
			const anchor = document.createElement('a')
			anchor.href = objectUrl
			anchor.download = info?.filename || 'RemaPomiary.apk'
			document.body.appendChild(anchor)
			anchor.click()
			anchor.remove()
			URL.revokeObjectURL(objectUrl)
			setSuccess(`Rozpoczęto pobieranie pliku ${info?.filename || 'RemaPomiary.apk'}.`)
		} catch (err) {
			setError(getErrorMessage(err))
		} finally {
			setDownloading(false)
		}
	}

	return (
		<div className="form-stack" style={{ gap: 20, maxWidth: 860 }}>
			<div className="page-header" style={{ marginBottom: 0 }}>
				<div>
					<h1>Pobierz aplikację RemaPomiary</h1>
					<p className="muted" style={{ margin: 0 }}>
						Plik instalacyjny APK na tablet z systemem Android.
					</p>
				</div>
			</div>

			<div className="callout-tablet">
				<strong>Wymagania sprzętowe: wyłącznie tablet Android (nie działa na telefonie).</strong>
				<div style={{ fontSize: '0.94rem', marginTop: 4 }}>
					Aplikacja RemaPomiary została przygotowana pod duży ekran tabletu Android i nie obsługuje
					smartfonów. 1 licencja = 1 tablet.
				</div>
			</div>

			<Alert variant="success" onClose={() => setSuccess('')}>{success}</Alert>
			<Alert variant="error" onClose={() => setError('')}>{error}</Alert>

			{loading ? (
				<Loader text="Sprawdzanie dostępności pliku instalacyjnego na serwerze..." />
			) : (
				<section className="card form-stack">
					<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
						<div>
							<h2 style={{ marginBottom: 4 }}>Plik instalacyjny na tablet Android</h2>
							<div className="muted" style={{ fontSize: '0.9rem' }}>
								Plik: <code>{info?.filename || 'RemaPomiary.apk'}</code> • Wersja:{' '}
								<strong>{info?.version || '1.0.0'}</strong> • Wymagania:{' '}
								<strong>{info?.min_android || 'Android (tablet)'}</strong>
							</div>
						</div>
						{info?.available ? (
							<span className="badge badge-success">Plik gotowy do pobrania</span>
						) : (
							<span className="badge badge-warning">Brak pliku na serwerze</span>
						)}
					</div>

					{info?.available ? (
						<>
							<div className="grid grid-2">
								<div>
									<div className="muted" style={{ fontSize: '0.84rem' }}>Rozmiar pliku</div>
									<strong>{formatFileSize(info.file_size_bytes)}</strong>
								</div>
								<div>
									<div className="muted" style={{ fontSize: '0.84rem' }}>Ostatnia aktualizacja pliku</div>
									<strong>{formatDateTime(info.updated_at)}</strong>
								</div>
							</div>
							<div>
								<button
									type="button"
									className="btn btn-primary btn-lg"
									onClick={handleDownload}
									disabled={downloading}
								>
									{downloading ? 'Pobieranie pliku...' : `Pobierz ${info.filename}`}
								</button>
							</div>
						</>
					) : (
						<Alert variant="info">
							Plik instalacyjny (<code>{info?.filename || 'RemaPomiary.apk'}</code>) nie został
							jeszcze umieszczony na serwerze. Po jego udostępnieniu pojawi się tutaj przycisk
							pobierania.
						</Alert>
					)}
				</section>
			)}

			<section className="card form-stack">
				<h2>Krótka instrukcja instalacji i uruchomienia</h2>
				<ol style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 10 }}>
					<li>
						<strong>Pobierz plik na tablet Android:</strong> Otwórz ten portal w przeglądarce na
						swoim tablecie z systemem Android i kliknij przycisk pobierania pliku <code>.apk</code>{' '}
						(lub prześlij pobrany plik z komputera na tablet).
					</li>
					<li>
						<strong>Zezwól na instalację z tego źródła:</strong> Po uruchomieniu pobranego pliku
						system Android może poprosić o jednorazową zgodę na instalację aplikacji z przeglądarki
						lub menedżera plików („Zezwól z tego źródła”).
					</li>
					<li>
						<strong>Zainstaluj aplikację:</strong> Zatwierdź komunikat przyciskiem{' '}
						<em>„Zainstaluj”</em>, a następnie otwórz aplikację <strong>RemaPomiary</strong>.
					</li>
					<li>
						<strong>Zaloguj się i wybierz wolną licencję:</strong> Zaloguj się w aplikacji tymi
						samymi danymi co w portalu, wybierz jedną z wolnych licencji przypisanych do Twojego
						konta (1 licencja = 1 tablet).
					</li>
					<li>
						<strong>Praca bez internetu:</strong> Po wybraniu licencji możesz wykonywać pomiary
						offline przez <strong>30 dni</strong>. Raz na 30 dni połącz tablet z internetem i
						uruchom aplikację, aby automatycznie odświeżyć licencję.
					</li>
				</ol>
			</section>
		</div>
	)
}
