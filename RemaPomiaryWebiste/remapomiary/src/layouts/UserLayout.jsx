import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

const PRIMARY_USER_LINKS = [
	{ to: '/app', label: 'Licencje', end: true },
	{ to: '/app/dane', label: 'Dane' },
	{ to: '/app/orders', label: 'Zamówienia' },
	{ to: '/app/shop', label: 'Sklep' },
	{ to: '/app/download', label: 'Pobierz aplikację' },
]

const SECONDARY_USER_LINKS = [
	{ to: '/app/tickets', label: 'Pomoc (zgłoszenia)' },
	{ to: '/app/updates', label: 'Aktualizacje aplikacji' },
]

export function UserLayout() {
	const { user, isAdmin, logout } = useAuth()
	const [mobileNavOpen, setMobileNavOpen] = useState(false)
	const navigate = useNavigate()

	const handleLogout = async () => {
		await logout()
		navigate('/login')
	}

	return (
		<div className="dashboard-shell">
			<aside className="sidebar sidebar-desktop" aria-label="Menu panelu użytkownika">
				<div className="sidebar-brand">
					<span className="brand-mark">RP</span>
					<span>RemaPomiary</span>
					<span className="sidebar-role-tag">Klient</span>
				</div>

				<nav className="sidebar-nav">
					{PRIMARY_USER_LINKS.map((item) => (
						<NavLink
							key={item.to}
							to={item.to}
							end={item.end}
							className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
						>
							{item.label}
						</NavLink>
					))}

					<hr style={{ width: '100%', border: 'none', borderTop: '1px solid rgba(255,255,255,0.12)', margin: '8px 0' }} />

					{SECONDARY_USER_LINKS.map((item) => (
						<NavLink
							key={item.to}
							to={item.to}
							className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
						>
							{item.label}
						</NavLink>
					))}
				</nav>

				<div className="sidebar-footer">
					{isAdmin ? (
						<Link to="/admin" className="btn btn-primary btn-sm">
							Przejdź do panelu admina
						</Link>
					) : null}
					<Link to="/" className="sidebar-link">
						← Strona główna
					</Link>
					<button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
						Wyloguj się
					</button>
				</div>
			</aside>

			<div className="dashboard-main">
				<header className="dashboard-topbar">
					<div className="row-actions">
						<button
							type="button"
							className="mobile-menu-btn"
							onClick={() => setMobileNavOpen((prev) => !prev)}
							aria-label="Menu panelu"
						>
							{mobileNavOpen ? '✕' : '☰'}
						</button>
						<div>
							<strong>{user?.company?.company_name || 'Panel klienta'}</strong>
							<span className="muted" style={{ marginLeft: 8, fontSize: '0.88rem' }}>
								({user?.login})
							</span>
						</div>
					</div>

					<div className="row-actions">
						<Link to="/app/shop" className="btn btn-primary btn-sm">
							Sklep licencji
						</Link>
					</div>
				</header>

				{mobileNavOpen ? (
					<nav className="mobile-drawer" aria-label="Menu mobilne użytkownika">
						{[...PRIMARY_USER_LINKS, ...SECONDARY_USER_LINKS].map((item) => (
							<NavLink
								key={item.to}
								to={item.to}
								end={item.end}
								className="nav-link"
								onClick={() => setMobileNavOpen(false)}
							>
								{item.label}
							</NavLink>
						))}
						{isAdmin ? (
							<Link to="/admin" className="btn btn-primary btn-sm" onClick={() => setMobileNavOpen(false)}>
								Panel Administratora
							</Link>
						) : null}
						<Link to="/" className="nav-link" onClick={() => setMobileNavOpen(false)}>
							Strona główna
						</Link>
						<button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
							Wyloguj się
						</button>
					</nav>
				) : null}

				<main className="dashboard-content">
					<Outlet />
				</main>
			</div>
		</div>
	)
}
