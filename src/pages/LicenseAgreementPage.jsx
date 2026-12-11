import { Link } from 'react-router-dom'

export function LicenseAgreementPage() {
	return (
		<section className="section">
			<div className="container" style={{ maxWidth: 860 }}>
				<div style={{ marginBottom: 16 }}>
					<Link to="/" className="btn btn-sm btn-secondary">
						← Powrót na stronę główną
					</Link>
				</div>

				<article className="card form-stack" style={{ gap: 16 }}>
					<h1>Umowa licencyjna aplikacji mobilnej RemaPomiary</h1>
					<p className="muted">
						Niniejsza umowa określa zasady korzystania z licencji do aplikacji mobilnej
						RemaPomiary.
					</p>

					<div>
						<h2>1. Przedmiot i czas trwania licencji</h2>
						<p>
							Licencje sprzedawane w portalu RemaPomiary są <strong>dożywotnie (bezterminowe)</strong>{' '}
							— jednorazowy zakup pakietu uprawnia do korzystania z przyznanych licencji bez
							cyklicznych opłat abonamentowych, o ile licencja nie została odebrana z powodu
							naruszenia warunków umowy.
						</p>
					</div>

					<div>
						<h2>2. Aktywacja i przypisanie do urządzenia</h2>
						<p>
							Każda pojedyncza licencja może zostać aktywowana w aplikacji mobilnej RemaPomiary
							za pomocą unikalnego kodu licencyjnego przypisanego do konta użytkownika. Aktywacja
							wiąże licencję z urządzeniem mobilnym.
						</p>
					</div>

					<div>
						<h2>3. Ograniczenia</h2>
						<p>
							Zabronione jest udostępnianie kodów licencyjnych osobom trzecim poza firmą
							licencjobiorcy, obchodzenie mechanizmów weryfikacji licencji oraz nieuprawniona
							dystrybucja aplikacji mobilnej.
						</p>
					</div>
				</article>
			</div>
		</section>
	)
}
