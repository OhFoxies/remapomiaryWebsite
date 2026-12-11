import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert } from '../components/Alert'
import { Loader } from '../components/Loader'
import { ProductCard } from '../components/ProductCard'
import { useAuth } from '../hooks/useAuth'
import { apiFetch } from '../utils/api'
import { formatDate, getErrorMessage } from '../utils/formatters'

export function HomePage() {

	const { isAuthenticated } = useAuth()

	const [products, setProducts] = useState([])
	const [productsLoading, setProductsLoading] = useState(true)
	const [productsError, setProductsError] = useState('')

	const [news, setNews] = useState([])
	const [newsLoading, setNewsLoading] = useState(true)
	const [newsError, setNewsError] = useState('')

	useEffect(() => {

		let active = true

		apiFetch('/products', { method: 'GET', params: { limit: 12 }, auth: false })
			.then((data) => {
				if (active) setProducts(Array.isArray(data) ? data : [])
			})
			.catch((err) => {
				if (active) setProductsError(getErrorMessage(err))
			})
			.finally(() => {
				if (active) setProductsLoading(false)
			})

		apiFetch('/news', { method: 'GET', params: { limit: 3 }, auth: false })
			.then((data) => {
				if (active) setNews(Array.isArray(data) ? data : [])
			})
			.catch((err) => {
				if (active) setNewsError(getErrorMessage(err))
			})
			.finally(() => {
				if (active) setNewsLoading(false)
			})

		return () => {
			active = false
		}
	}, [])

	return (
		<div>

			<section className="hero-section">
				<div className="container hero-grid">
					<div className="fade-in">
						<span className="hero-eyebrow">Aplikacja na tablet Android • Dla elektryków i pomiarowców</span>
						<h1 className="hero-title">RemaPomiary</h1>
						<p className="hero-lead">
							Profesjonalna aplikacja stworzona <strong>stricte pod wykonywanie pomiarów elektrycznych
							w mieszkaniach w dużych blokach</strong>. Generuje rzetelne protokoły na bieżąco,
							pilnuje poprawności danych i pozwala pracować bez internetu —{' '}
							<strong>1 licencja = 1 tablet, dożywotnio bez abonamentu</strong>.
						</p>

						<div className="callout-tablet" style={{ marginBottom: 22 }}>
							<strong>Wymagania aplikacji: wyłącznie tablet z systemem Android.</strong>
							<div style={{ fontSize: '0.93rem', marginTop: 4 }}>
								Aplikacja <strong>NIE działa na telefonie (smartfonie)</strong> — duży ekran
								tabletu zapewnia czytelność tabel pomiarowych i wygodne generowanie protokołów w terenie.
							</div>
						</div>

						<div className="hero-actions">
							<a href="#aplikacja" className="btn btn-secondary btn-lg">
								Poznaj aplikację
							</a>
							<Link to="/przykladowe-protokoly" className="btn btn-secondary btn-lg">
								Przykładowe protokoły PDF
							</Link>
							<Link
								to={isAuthenticated ? '/app/shop' : '/register'}
								className="btn btn-primary btn-lg"
							>
								Kup dożywotnią licencję
							</Link>
							{!isAuthenticated ? (
								<Link to="/login" className="btn btn-secondary btn-lg">
									Zaloguj się
								</Link>
							) : (
								<Link to="/app/download" className="btn btn-secondary btn-lg">
									Pobierz aplikację
								</Link>
							)}
						</div>
					</div>

					<div className="fade-in">
						<div className="tablet-mockup" aria-label="Podgląd aplikacji RemaPomiary na tablet Android">
							<div className="tablet-camera-dot" />
							<div className="tablet-screen">
								<div>
									<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
										<strong style={{ color: 'var(--text-heading)' }}>RemaPomiary — Tablet Android</strong>
										<span className="badge badge-success">Licencja dożywotnia</span>
									</div>
									<div className="screenshot-placeholder">
<img
	src="/screenshots/3.png"
	alt="Aplikacja RemaPomiary na tablecie Android"
	style={{
		width: '100%',
		borderRadius: 10,
		display: 'block',
		marginBottom: 16,
		border: '1px solid var(--border)',
	}}
/>                  </div>
								</div>
								<div className="grid grid-2" style={{ gap: 10 }}>
									<div className="card" style={{ padding: 12 }}>
										<div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Urządzenie</div>
										<strong style={{ fontSize: '0.92rem' }}>
											Wyłącznie tablet Android (nie działa na telefonie)
										</strong>
									</div>
									<div className="card" style={{ padding: 12 }}>
										<div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Praca bez sieci</div>
										<strong style={{ fontSize: '0.92rem' }}>
											Offline na blokach — połączenie raz na 30 dni
										</strong>
									</div>
									<div className="card" style={{ padding: 12 }}>
										<div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Licencjonowanie</div>
										<strong style={{ fontSize: '0.92rem' }}>
											1 licencja = 1 urządzenie, wybór po zalogowaniu
										</strong>
									</div>
									<div className="card" style={{ padding: 12 }}>
										<div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Dokumentacja</div>
										<strong style={{ fontSize: '0.92rem' }}>
											Czytelne protokoły PDF na bieżąco
										</strong>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</section>

			<section id="aplikacja" className="section">
				<div className="container">
					<div className="section-header">
						<h2>Dla kogo jest aplikacja RemaPomiary i jak działa?</h2>
						<p className="section-subtitle">
							Aplikacja powstała z myślą o <strong>elektrykach</strong> oraz{' '}
							<strong>osobach wykonujących pomiary instalacji elektrycznych</strong> — w szczególności
							przy przeglądach mieszkań w dużych blokach i budynkach wielorodzinnych.
						</p>
					</div>

					<div className="grid grid-3">
						<article className="card fade-in">
							<div className="screenshot-placeholder" style={{ marginBottom: 16 }}>
<img
	src="/screenshots/1.png"
	alt="Aplikacja RemaPomiary na tablecie Android"
	style={{
		width: '100%',
		borderRadius: 10,
		display: 'block',
		marginBottom: 16,
		border: '1px solid var(--border)',
	}}
/>              </div>
							<h3>Dla elektryków i pomiarowców w dużych blokach</h3>
							<p className="muted" style={{ margin: 0 }}>
								Układ aplikacji odwzorowuje strukturę klatek, pięter i lokali mieszkalnych.
								Dostosowujesz strukturę do konkretnego obiektu raz, a następnie sprawnie
								przeprowadzasz rzetelne pomiary w kolejnych mieszkaniach.
							</p>
						</article>

						<article className="card fade-in">
							<div className="screenshot-placeholder" style={{ marginBottom: 16 }}>
								<img
									src="/screenshots/2.png"
									alt="Aplikacja RemaPomiary na tablecie Android"
									style={{
										width: '100%',
										borderRadius: 10,
										display: 'block',
										marginBottom: 16,
										border: '1px solid var(--border)',
									}}
								/>
								</div>
							<h3>Wymaga tabletu Android (nie działa na telefonie)</h3>
							<p className="muted" style={{ margin: 0 }}>
								Aplikacja działa wyłącznie na <strong>tablecie z systemem Android</strong> (nie
								uruchamia się na telefonach). Duży ekran gwarantuje przejrzystość, wygodne
								wprowadzanie wyników i natychmiastową kontrolę poprawności danych.
							</p>
						</article>

						<article className="card fade-in">
							<div className="screenshot-placeholder" style={{ marginBottom: 16 }}>
<img
						src="/screenshots/4.png"
						alt="Aplikacja RemaPomiary na tablecie Android"
						style={{
							width: '100%',
							borderRadius: 10,
							display: 'block',
							marginBottom: 16,
							border: '1px solid var(--border)',
						}}
					/>              </div>
							<h3>Pomiary w domach</h3>
							<p className="muted" style={{ margin: 0 }}>
								W domach, z dużą ilością rozdzielonych obwodów jedne zabezpieczone RCD, drugie nie mamy możliwość dokładnej dokumentacji
							</p>
						</article>
					</div>
				</div>
			</section>

			<section id="korzysci" className="section section-muted">
				<div className="container">
					<div className="section-header">
						<h2>Zalety aplikacji RemaPomiary</h2>
						<p className="section-subtitle">
							Narzędzie projektowane w konsultacji z praktykującymi elektrykami, które przyspiesza
							pracę na obiekcie i ogranicza ryzyko błędów.
						</p>
					</div>

					<div className="grid grid-4">
						<div className="card">
							<h3 style={{ fontSize: '1.05rem' }}>Stworzona pod mieszkania w dużych blokach</h3>
							<p className="muted" style={{ margin: 0, fontSize: '0.92rem' }}>
								Zaprojektowana stricte pod seryjne wykonywanie pomiarów w lokalach mieszkalnych
								w budynkach wielorodzinnych.
							</p>
						</div>
						<div className="card">
							<h3 style={{ fontSize: '1.05rem' }}>Możliwość wykonania rzetelnych pomiarów</h3>
							<p className="muted" style={{ margin: 0, fontSize: '0.92rem' }}>
								Uporządkowany schemat badań wspiera wykonanie kompletnego i dokładnego przeglądu
								każdego mieszkania i obwodu.
							</p>
						</div>
						<div className="card">
							<h3 style={{ fontSize: '1.05rem' }}>Łatwość obsługi i przejrzystość</h3>
							<p className="muted" style={{ margin: 0, fontSize: '0.92rem' }}>
								Czytelny interfejs dopasowany do ekranu tabletu pozwala od razu skupić się na
								pomiarach zamiast szukania opcji.
							</p>
						</div>
						<div className="card">
							<h3 style={{ fontSize: '1.05rem' }}>Generowanie protokołów na bieżąco</h3>
							<p className="muted" style={{ margin: 0, fontSize: '0.92rem' }}>
								Gotowe, estetyczne protokoły powstają równolegle z wykonywaniem pomiarów, bez
								wielogodzinnego przepisywania w biurze.
							</p>
						</div>
						<div className="card">
							<h3 style={{ fontSize: '1.05rem' }}>Pilnowanie poprawności danych</h3>
							<p className="muted" style={{ margin: 0, fontSize: '0.92rem' }}>
								Aplikacja na bieżąco kontroluje spójność i kompletność wprowadzanych wyników oraz
								parametrów zabezpieczeń.
							</p>
						</div>
						<div className="card">
							<h3 style={{ fontSize: '1.05rem' }}>Dostosowywanie do obiektu</h3>
							<p className="muted" style={{ margin: 0, fontSize: '0.92rem' }}>
								Swobodnie dopasowujesz układ budynku, liczbę klatek, mieszkań oraz rodzaje obwodów
								do badanego obiektu.
							</p>
						</div>
						<div className="card">
							<h3 style={{ fontSize: '1.05rem' }}>Mniejsza szansa na pomyłki</h3>
							<p className="muted" style={{ margin: 0, fontSize: '0.92rem' }}>
								Przejrzyste prowadzenie krok po kroku i automatyczna weryfikacja ograniczają
								ryzyko przeoczeń i błędów rachunkowych.
							</p>
						</div>
						<div className="card">
							<h3 style={{ fontSize: '1.05rem' }}>Tworzona w konsultacji z elektrykami</h3>
							<p className="muted" style={{ margin: 0, fontSize: '0.92rem' }}>
								Funkcje i kolejność wprowadzania danych wynikają z realnego doświadczenia osób
								wykonujących pomiary na co dzień.
							</p>
						</div>
					</div>
				</div>
			</section>

			<section className="section">
				<div className="container">
					<div
						className="card card-elevated"
						style={{
							display: 'flex',
							flexWrap: 'wrap',
							justifyContent: 'space-between',
							alignItems: 'center',
							gap: 20,
							padding: 28,
							borderColor: 'var(--primary-border)',
							background: 'linear-gradient(135deg, #ffffff 0%, #eff6ff 100%)',
						}}
					>
						<div style={{ maxWidth: 680 }}>
							<span className="badge badge-info" style={{ marginBottom: 8 }}>
								Przykładowe protokoły PDF
							</span>
							<h2 style={{ marginBottom: 8 }}>Czytelne, rzetelne protokoły</h2>
							<p className="muted" style={{ margin: 0 }}>
								Otwórz zakładkę Przykładowe protokoły i obejrzyj gotowe pliki PDF w ramkach tabletu
								bezpośrednio w przeglądarce — dokładnie tak, jak wyglądają dokumenty generowane
								na bieżąco przez aplikację RemaPomiary.
							</p>
						</div>
						<Link to="/przykladowe-protokoly" className="btn btn-primary btn-lg">
							Zobacz przykładowe protokoły →
						</Link>
					</div>
				</div>
			</section>

			<section id="licencje" className="section section-muted">
				<div className="container">
					<div className="section-header">
						<h2>Dożywotnie licencje na aplikację RemaPomiary</h2>
						<p className="section-subtitle">
							Wszystkie licencje są <strong>dożywotnie</strong> (jednorazowy zakup bez abonamentu).{' '}
							<strong>1 licencja = 1 tablet Android</strong>. Aplikacja działa offline i wymaga
							połączenia z internetem jedynie raz na 30 dni w celu odświeżenia licencji.
						</p>
					</div>

					{productsError ? <Alert variant="error">{productsError}</Alert> : null}
					{productsLoading ? (
						<Loader text="Pobieranie pakietów licencyjnych..." />
					) : products.length === 0 ? (
						<div className="card">
							<p className="muted" style={{ margin: 0 }}>
								Aktualnie brak dostępnych pakietów licencyjnych w ofercie.
							</p>
						</div>
					) : (
						<div className="grid grid-3">
							{products.map((product) => (
								<ProductCard
									key={product.id}
									product={product}
									actionSlot={
										<Link
											to={isAuthenticated ? `/app/shop?product=${product.id}` : '/login'}
											className="btn btn-primary"
											style={{ width: '100%' }}
										>
											{isAuthenticated ? 'Zamów pakiet' : 'Zaloguj się, aby kupić'}
										</Link>
									}
								/>
							))}
						</div>
					)}
				</div>
			</section>

			<section id="aktualnosci" className="section">
				<div className="container">
					<div className="page-header">
						<div>
							<h2>Aktualizacje aplikacji</h2>
							<p className="muted" style={{ margin: 0 }}>
								Najnowsze informacje o nowościach i usprawnieniach w aplikacji tabletowej RemaPomiary.
							</p>
						</div>
						<Link to="/news" className="btn btn-secondary">
							Wszystkie aktualizacje
						</Link>
					</div>

					{newsError ? <Alert variant="error">{newsError}</Alert> : null}
					{newsLoading ? (
						<Loader text="Ładowanie aktualizacji..." />
					) : news.length === 0 ? (
						<div className="card">
							<p className="muted" style={{ margin: 0 }}>
								Brak opublikowanych aktualizacji aplikacji.
							</p>
						</div>
					) : (
						<div className="grid grid-3">
							{news.map((item) => (
								<article
									key={item.id}
									className="card"
									style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 12 }}
								>
									<div>
										<div className="muted" style={{ fontSize: '0.84rem', marginBottom: 6 }}>
											{formatDate(item.published_at || item.created_at)}
										</div>
										<h3>{item.title}</h3>
										<p className="muted" style={{ margin: 0 }}>
											{item.content.length > 160
												? `${item.content.slice(0, 160)}...`
												: item.content}
										</p>
									</div>
									<div>
										<Link to={`/news/${item.id}`} className="btn btn-sm btn-secondary">
											Czytaj więcej
										</Link>
									</div>
								</article>
							))}
						</div>
					)}
				</div>
			</section>

			<section id="pomoc" className="section section-muted">
				<div className="container">
					<div className="section-header">
						<h2>Najczęstsze pytania (FAQ)</h2>
						<p className="section-subtitle">
							Najważniejsze informacje o wymaganiach sprzętowych, działaniu offline i aktywacji
							licencji w aplikacji RemaPomiary.
						</p>
					</div>

					<div className="grid grid-2" style={{ marginBottom: 24 }}>
						<div className="card">
							<h3 style={{ fontSize: '1.05rem' }}>Czy aplikacja działa na telefonie?</h3>
							<p className="muted" style={{ margin: 0 }}>
								Nie. Aplikacja RemaPomiary jest zaprojektowana wyłącznie na{' '}
								<strong>tablet z systemem Android</strong> i nie działa na telefonach.
							</p>
						</div>
						<div className="card">
							<h3 style={{ fontSize: '1.05rem' }}>Jak wygląda aktywacja i praca bez internetu?</h3>
							<p className="muted" style={{ margin: 0 }}>
								Po zalogowaniu się w aplikacji na tablecie wybierasz jedną z{' '}
								<strong>wolnych</strong> licencji ze swojego konta (1 licencja = 1 urządzenie).
								Aplikacja działa offline i wymaga połączenia z internetem jedynie raz na 30 dni.
							</p>
						</div>
						<div className="card">
							<h3 style={{ fontSize: '1.05rem' }}>Czy licencje są dożywotnie?</h3>
							<p className="muted" style={{ margin: 0 }}>
								Tak. Licencja jest przypisywana do konta bezterminowo po jednorazowym zakupie.
								Po 30 dniach pracy offline wymaga wyłącznie krótkiego odświeżenia przez internet.
							</p>
						</div>
						<div className="card">
							<h3 style={{ fontSize: '1.05rem' }}>Skąd pobrać aplikację i uzyskać pomoc?</h3>
							<p className="muted" style={{ margin: 0 }}>
								Po zalogowaniu w portalu przejdź do zakładki <strong>Pobierz aplikację</strong>{' '}
								w panelu klienta. W razie pytań utwórz zgłoszenie w panelu lub napisz na{' '}
								<a href="mailto:remapomiary@gmail.com">remapomiary@gmail.com</a>.
							</p>
						</div>
					</div>

					<div className="card" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
						<div>
							<h3>Potrzebujesz pomocy technicznej?</h3>
							<p className="muted" style={{ margin: 0 }}>
								Skontaktuj się z nami mailowo pod adresem{' '}
								<a href="mailto:remapomiary@gmail.com">remapomiary@gmail.com</a> lub otwórz
								zgłoszenie po zalogowaniu.
							</p>
						</div>
						<Link to={isAuthenticated ? '/app/tickets' : '/login'} className="btn btn-primary">
							{isAuthenticated ? 'Otwórz zgłoszenie' : 'Zaloguj się'}
						</Link>
					</div>
				</div>
			</section>
		</div>
	)
}
