import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

const ADMIN_LINKS = [
	{ to: '/admin', label: 'Dashboard', end: true },
	{ to: '/admin/users', label: 'Użytkownicy' },
	{ to: '/admin/companies', label: 'Firmy' },
	{ to: '/admin/licenses', label: 'Licencje' },
	{ to: '/admin/products', label: 'Produkty' },
	{ to: '/admin/orders', label: 'Zamówienia' },
	{ to: '/admin/discounts', label: 'Kody rabatowe' },
	{ to: '/admin/news', label: 'Aktualizacje aplikacji' },
	{ to: '/admin/tickets', label: 'Zgłoszenia' },
	{ to: '/admin/emails', label: 'Logi e-mail' },
]

export function AdminLayout() {
	const { user, logout } = useAuth()
	const [mobileNavOpen, setMobileNavOpen] = useState(false)
	const navigate = useNavigate()

	const handleLogout = async () => {
		await logout()
		navigate('/login')
	}

	return (
		<div className="dashboard-shell">
			<aside className="sidebar sidebar-admin sidebar-desktop" aria-label="Menu panelu administratora">
				<div className="sidebar-brand">
					<span className="brand-mark">RP</span>
					<span>RemaPomiary</span>
					<span className="sidebar-role-tag">Admin</span>
				</div>

				<nav className="sidebar-nav">
					{ADMIN_LINKS.map((item) => (
						<NavLink
							key={item.to}
							to={item.to}
							end={item.end}
							className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
						>
							{item.label}
						</NavLink>
					))}
				</nav>

				<div className="sidebar-footer">
					<Link to="/app" className="sidebar-link">
						Panel klienta
					</Link>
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
							aria-label="Menu administratora"
						>
							{mobileNavOpen ? '✕' : '☰'}
						</button>
						<div>
							<strong>Panel Administratora</strong>
							<span className="muted" style={{ marginLeft: 8, fontSize: '0.88rem' }}>
								zalogowano jako {user?.login}
							</span>
						</div>
					</div>

					<div className="row-actions">
						<Link to="/admin/news" className="btn btn-primary btn-sm">
							Dodaj aktualizację
						</Link>
					</div>
				</header>

				{mobileNavOpen ? (
					<nav className="mobile-drawer" aria-label="Menu mobilne administratora">
						{ADMIN_LINKS.map((item) => (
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
						<Link to="/app" className="nav-link" onClick={() => setMobileNavOpen(false)}>
							Panel klienta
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
