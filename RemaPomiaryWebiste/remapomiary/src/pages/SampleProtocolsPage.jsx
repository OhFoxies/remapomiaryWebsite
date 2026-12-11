import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

const SAMPLE_PROTOCOLS = [
	{
		id: 'mieszkanie',
		badge: 'Protokół lokalowy',
		tabletTitle: 'RemaPomiary',
		title: 'Protokół z pomiarów w lokalu mieszkalnym',
		description:
			'Przejrzyste zestawienie pomiarów impedancji pętli zwarcia, wyłączników RCD oraz rezystancji izolacji, generowane na bieżąco podczas obchodu mieszkań w dużym bloku.',
		pdfUrl: '/protocols/protokol_1.pdf',
		fileName: 'RemaPomiary-Przyklad-Mieszkanie.pdf',
	},
	{
		id: 'klatka',
		badge: 'Zestawienie blokowe',
		tabletTitle: 'RemaPomiary',
		title: 'Zestawienie pomiarów wszystkich mieszkań w bloku',
		description:
			'Czytelny raport dla zarządcy lub wspólnoty mieszkaniowej obejmujący wiele lokali oraz części wspólne budynku, gotowy do przekazania zaraz po zakończeniu prac.',
		pdfUrl: '/protocols/protokol_2.pdf',
		fileName: 'RemaPomiary-Przyklad-Blok.pdf',
	},
]

export function SampleProtocolsPage() {

	const { isAuthenticated } = useAuth()

	return (
		<section className="section">
			<div className="container">
				<div className="section-header" style={{ maxWidth: 820 }}>
					<span className="hero-eyebrow">Dokumentacja z aplikacji mobilnej</span>
					<h1 style={{ marginTop: 6, marginBottom: 12 }}>Czytelne, rzetelne protokoły</h1>
					<p className="section-subtitle" style={{ marginBottom: 12 }}>
						Zobacz przykładowe protokoły PDF generowane bezpośrednio w aplikacji RemaPomiary na
						tablecie Android. Aplikacja pilnuje poprawności wprowadzanych danych i tworzy gotową
						dokumentację na bieżąco w trakcie pomiarów — bez przepisywania tabel po godzinach.
					</p>
					<div className="row-actions">

						<Link to={isAuthenticated ? '/app/shop' : '/register'} className="btn btn-primary">
							{isAuthenticated ? 'Kup dożywotnią licencję' : 'Załóż konto i kup licencję'}
						</Link>
						<Link to="/" className="btn btn-secondary">
							← Powrót na stronę główną
						</Link>
					</div>
				</div>

				<div className="grid grid-2" style={{ gap: 28, alignItems: 'start' }}>
					{SAMPLE_PROTOCOLS.map((item) => (
						<article key={item.id} className="form-stack" style={{ gap: 14 }}>
							<div className="card" style={{ padding: 18 }}>
								<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 8 }}>
									<span className="badge badge-info">{item.badge}</span>
									<span className="muted" style={{ fontSize: '0.84rem' }}>Format PDF</span>
								</div>
								<h2 style={{ fontSize: '1.22rem', marginBottom: 6 }}>{item.title}</h2>
								<p className="muted" style={{ margin: 0, fontSize: '0.94rem' }}>
									{item.description}
								</p>
							</div>

							<div className="protocol-tablet-frame" aria-label={`Ramka tabletu: ${item.title}`}>
								<div className="protocol-tablet-topbar">
									<span>{item.tabletTitle}</span>
									<span>Tablet</span>
								</div>
								<div className="protocol-tablet-screen">
									<iframe
										className="pdf-viewer-frame"
										src={`${item.pdfUrl}#view=FitH`}
										title={item.title}
									/>
								</div>
								<div className="row-actions" style={{ justifyContent: 'space-between', paddingTop: 4 }}>
									<a
										href={item.pdfUrl}
										target="_blank"
										rel="noreferrer"
										className="btn btn-sm btn-secondary"
									>
										Otwórz PDF na pełnym ekranie
									</a>
									<a
										href={item.pdfUrl}
										download={item.fileName}
										className="btn btn-sm btn-primary"
									>
										Pobierz przykład (.pdf)
									</a>
								</div>
							</div>
						</article>
					))}
				</div>
			</div>
		</section>
	)
}
