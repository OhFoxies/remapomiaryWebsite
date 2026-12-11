import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

const CURRENT_YEAR = new Date().getFullYear()

export function PublicLayout() {
	const { isAuthenticated, isAdmin, user, logout } = useAuth()
	const [mobileOpen, setMobileOpen] = useState(false)
	const navigate = useNavigate()

	const handleLogout = async () => {
		await logout()
		setMobileOpen(false)
		navigate('/')
	}

	return (
		<div className="app-shell">
			<header className="site-header">
				<div className="container header-inner">
					<Link to="/" className="brand" onClick={() => setMobileOpen(false)}>
						<span className="brand-mark">RP</span>
						<span>RemaPomiary</span>
					</Link>

					<nav className="nav-links nav-desktop" aria-label="Nawigacja główna">
						<a href="/#aplikacja" className="nav-link">
							Aplikacja
						</a>
						<a href="/#korzysci" className="nav-link">
							Zalety
						</a>
						<NavLink to="/przykladowe-protokoly" className="nav-link">
							Przykładowe protokoły
						</NavLink>
						<a href="/#licencje" className="nav-link">
							Licencje
						</a>
						<NavLink to="/news" className="nav-link">
							Aktualizacje aplikacji
						</NavLink>
						<a href="/#pomoc" className="nav-link">
							Pomoc
						</a>
					</nav>

					<div className="header-actions nav-desktop">
						{isAuthenticated ? (
							<>
								<Link to="/app" className="btn btn-secondary btn-sm">
									Panel ({user?.login})
								</Link>
								{isAdmin ? (
									<Link to="/admin" className="btn btn-primary btn-sm">
										Panel Admina
									</Link>
								) : null}
								<button
									type="button"
									className="btn btn-secondary btn-sm"
									onClick={handleLogout}
								>
									Wyloguj
								</button>
							</>
						) : (
							<>
								<Link to="/login" className="btn btn-secondary btn-sm">
									Logowanie
								</Link>
								<Link to="/register" className="btn btn-primary btn-sm">
									Rejestracja
								</Link>
							</>
						)}
					</div>

					<button
						type="button"
						className="mobile-menu-btn"
						aria-label="Otwórz menu"
						aria-expanded={mobileOpen}
						onClick={() => setMobileOpen((prev) => !prev)}
					>
						{mobileOpen ? '✕' : '☰'}
					</button>
				</div>

				{mobileOpen ? (
					<div className="mobile-drawer">
						<a href="/#aplikacja" className="nav-link" onClick={() => setMobileOpen(false)}>
							Aplikacja
						</a>
						<a href="/#korzysci" className="nav-link" onClick={() => setMobileOpen(false)}>
							Zalety
						</a>
						<Link
							to="/przykladowe-protokoly"
							className="nav-link"
							onClick={() => setMobileOpen(false)}
						>
							Przykładowe protokoły
						</Link>
						<a href="/#licencje" className="nav-link" onClick={() => setMobileOpen(false)}>
							Licencje
						</a>
						<Link to="/news" className="nav-link" onClick={() => setMobileOpen(false)}>
							Aktualizacje aplikacji
						</Link>
						<a href="/#pomoc" className="nav-link" onClick={() => setMobileOpen(false)}>
							Pomoc i kontakt
						</a>
						<hr style={{ width: '100%', border: 'none', borderTop: '1px solid var(--border)' }} />
						{isAuthenticated ? (
							<>
								<Link to="/app" className="btn btn-secondary" onClick={() => setMobileOpen(false)}>
									Panel użytkownika ({user?.login})
								</Link>
								{isAdmin ? (
									<Link to="/admin" className="btn btn-primary" onClick={() => setMobileOpen(false)}>
										Panel Administratora
									</Link>
								) : null}
								<button type="button" className="btn btn-secondary" onClick={handleLogout}>
									Wyloguj
								</button>
							</>
						) : (
							<>
								<Link to="/login" className="btn btn-secondary" onClick={() => setMobileOpen(false)}>
									Logowanie
								</Link>
								<Link to="/register" className="btn btn-primary" onClick={() => setMobileOpen(false)}>
									Rejestracja
								</Link>
							</>
						)}
					</div>
				) : null}
			</header>

			<main style={{ flex: 1 }}>
				<Outlet />
			</main>

			<footer className="site-footer">
				<div className="container">
					<div className="footer-grid">
						<div>
							<h3>RemaPomiary</h3>
							<p style={{ color: '#94a3b8', fontSize: '0.94rem' }}>
								Aplikacja na tablet Android dla elektryków i osób wykonujących pomiary w mieszkaniach
								w dużych blokach. Dożywotnie licencje bez abonamentu (1 licencja = 1 tablet).
							</p>
						</div>
						<div>
							<h4>Nawigacja</h4>
							<ul className="footer-links">
								<li><a href="/#aplikacja">O aplikacji</a></li>
								<li><Link to="/przykladowe-protokoly">Przykładowe protokoły</Link></li>
								<li><a href="/#licencje">Pakiety licencyjne</a></li>
								<li><Link to="/news">Aktualizacje aplikacji</Link></li>
								<li><a href="/#pomoc">Pomoc i FAQ</a></li>
							</ul>
						</div>
						<div>
							<h4>Konto i dokumenty</h4>
							<ul className="footer-links">
								<li><Link to="/login">Logowanie</Link></li>
								<li><Link to="/register">Rejestracja</Link></li>
								<li><Link to="/umowa-licencyjna">Umowa licencyjna</Link></li>
							</ul>
						</div>
						<div>
							<h4>Kontakt</h4>
							<ul className="footer-links">
								<li>RemaPomiary</li>
								<li>
									<a href="mailto:remapomiary@gmail.com">remapomiary@gmail.com</a>
								</li>
							</ul>
						</div>
					</div>
					<div className="footer-bottom">
						<span>© {CURRENT_YEAR} RemaPomiary. Wszelkie prawa zastrzeżone.</span>
						<span>Portal licencyjny aplikacji mobilnej RemaPomiary</span>
					</div>
				</div>
			</footer>
		</div>
	)
}
