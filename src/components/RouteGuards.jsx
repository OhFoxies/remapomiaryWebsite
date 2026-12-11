import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { Loader } from './Loader'

/** Chroni trasy wymagające zalogowanego użytkownika. */
export function ProtectedRoute() {
	const { isAuthenticated, loading } = useAuth()
	const location = useLocation()

	if (loading) {
		return <Loader text="Sprawdzanie sesji..." />
	}
	if (!isAuthenticated) {
		return <Navigate to="/login" state={{ from: location }} replace />
	}

	return <Outlet />
}

/** Chroni trasy dostępne wyłącznie dla administratora. */
export function AdminRoute() {
	const { isAuthenticated, isAdmin, loading } = useAuth()
	const location = useLocation()

	if (loading) {
		return <Loader text="Sprawdzanie uprawnień..." />
	}
	if (!isAuthenticated) {
		return <Navigate to="/login" state={{ from: location }} replace />
	}
	if (!isAdmin) {
		return <Navigate to="/app" replace />
	}
	return <Outlet />
}
