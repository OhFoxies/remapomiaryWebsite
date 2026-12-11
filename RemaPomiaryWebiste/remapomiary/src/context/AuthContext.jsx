import { useCallback, useEffect, useState } from 'react'
import {
	apiFetch,
	clearStoredTokens,
	getStoredTokens,
	setStoredTokens,
} from '../utils/api'
import { AuthContext } from './authContextValue'

export function AuthProvider({ children }) {

	const [user, setUser] = useState(null)

	const [loading, setLoading] = useState(true)

	const refreshUser = useCallback(async () => {
		const { accessToken } = getStoredTokens()
		if (!accessToken) {
			setUser(null)
			setLoading(false)
			return null
		}
		try {
			const profile = await apiFetch('/auth/me', { method: 'GET', auth: true })
			setUser(profile)
			return profile
		} catch {
			clearStoredTokens()
			setUser(null)
			return null
		} finally {
			setLoading(false)
		}
	}, [])

	useEffect(() => {
		const { accessToken } = getStoredTokens()
		if (!accessToken) {

			Promise.resolve().then(() => {
				setUser(null)
				setLoading(false)
			})
			return
		}
		let active = true
		apiFetch('/auth/me', { method: 'GET', auth: true })
			.then((profile) => {
				if (active) setUser(profile)
			})
			.catch(() => {
				clearStoredTokens()
				if (active) setUser(null)
			})
			.finally(() => {
				if (active) setLoading(false)
			})
		return () => {
			active = false
		}
	}, [])

	useEffect(() => {
		const handleExpired = () => {
			clearStoredTokens()
			setUser(null)
		}
		window.addEventListener('auth:session-expired', handleExpired)
		return () => window.removeEventListener('auth:session-expired', handleExpired)
	}, [])

	const login = useCallback(async (identifier, password) => {
		const tokens = await apiFetch('/auth/login', {
			method: 'POST',
			body: { identifier, password },
			auth: false,
		})
		setStoredTokens(tokens.access_token, tokens.refresh_token)
		const profile = await apiFetch('/auth/me', { method: 'GET', auth: true })
		setUser(profile)
		return profile
	}, [])

	const acceptTokenPair = useCallback(async (accessToken, refreshToken) => {
		setStoredTokens(accessToken, refreshToken)
		const profile = await apiFetch('/auth/me', { method: 'GET', auth: true })
		setUser(profile)
		return profile
	}, [])

	const logout = useCallback(async () => {
		const { refreshToken } = getStoredTokens()
		if (refreshToken) {
			await apiFetch('/auth/logout', {
				method: 'POST',
				body: { refresh_token: refreshToken },
				auth: false,
			}).catch(() => {})
		}
		clearStoredTokens()
		setUser(null)
	}, [])

	const logoutAll = useCallback(async () => {
		await apiFetch('/auth/logout-all', { method: 'POST', auth: true }).catch(() => {})
		clearStoredTokens()
		setUser(null)
	}, [])

	const value = {
		user,
		loading,
		isAuthenticated: Boolean(user),
		isAdmin: user?.role === 'admin',
		login,
		acceptTokenPair,
		logout,
		logoutAll,
		refreshUser,
	}

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
