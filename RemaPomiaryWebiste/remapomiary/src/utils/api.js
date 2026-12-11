const BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '')

const ACCESS_TOKEN_KEY = 'rema_access_token'
const REFRESH_TOKEN_KEY = 'rema_refresh_token'

export class ApiError extends Error {
	constructor(status, message, data = null) {
		super(message)
		this.name = 'ApiError'
		this.status = status
		this.data = data
	}
}

export function getStoredTokens() {
	return {
		accessToken: localStorage.getItem(ACCESS_TOKEN_KEY),
		refreshToken: localStorage.getItem(REFRESH_TOKEN_KEY),
	}
}

export function setStoredTokens(accessToken, refreshToken) {
	if (accessToken) {
		localStorage.setItem(ACCESS_TOKEN_KEY, accessToken)
	}
	if (refreshToken) {
		localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken)
	}
}

export function clearStoredTokens() {
	localStorage.removeItem(ACCESS_TOKEN_KEY)
	localStorage.removeItem(REFRESH_TOKEN_KEY)
}

function extractErrorMessage(data, status) {
	if (!data) {
		return `Błąd serwera (kod ${status})`
	}
	if (typeof data.detail === 'string') {
		return data.detail
	}
	if (Array.isArray(data.detail)) {
		return data.detail
			.map((item) => {
				const fieldName = Array.isArray(item.loc) ? item.loc[item.loc.length - 1] : ''
				return fieldName ? `${fieldName}: ${item.msg}` : item.msg
			})
			.join('; ')
	}
	if (typeof data.message === 'string') {
		return data.message
	}
	return `Błąd żądania (kod ${status})`
}

let refreshPromise = null

async function refreshAccessToken() {
	const { refreshToken } = getStoredTokens()
	if (!refreshToken) {
		return null
	}

	if (!refreshPromise) {
		refreshPromise = (async () => {
			try {
				const res = await fetch(`${BASE_URL}/auth/refresh`, {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ refresh_token: refreshToken }),
				})
				if (!res.ok) {
					return null
				}
				const data = await res.json()

				setStoredTokens(data.access_token, data.refresh_token)
				return data.access_token
			} catch {
				return null
			} finally {

				refreshPromise = null
			}
		})()
	}

	return refreshPromise
}

export async function apiFetch(
	path,
	{
		method = 'GET',
		body = undefined,
		params = undefined,
		auth = true,
		retryOn401 = true,
		responseType = 'json',
	} = {},
) {

	let url = `${BASE_URL}${path}`
	if (params) {
		const search = new URLSearchParams()
		Object.entries(params).forEach(([key, value]) => {
			if (value !== undefined && value !== null && value !== '') {
				search.append(key, String(value))
			}
		})
		const queryString = search.toString()
		if (queryString) {
			url += `?${queryString}`
		}
	}

	const headers = {}
	if (body !== undefined) {
		headers['Content-Type'] = 'application/json'
	}
	if (auth) {
		const { accessToken } = getStoredTokens()
		if (accessToken) {

			headers.Authorization = `Bearer ${accessToken}`
		}
	}

	let response
	try {
		response = await fetch(url, {
			method,
			headers,
			body: body !== undefined ? JSON.stringify(body) : undefined,
		})
	} catch {
		throw new ApiError(0, 'Brak połączenia z serwerem API. Sprawdź, czy backend jest uruchomiony.')
	}

	if (response.status === 401 && auth && retryOn401) {
		const newAccessToken = await refreshAccessToken()
		if (newAccessToken) {

			return apiFetch(path, { method, body, params, auth, retryOn401: false, responseType })
		}

		clearStoredTokens()
		window.dispatchEvent(new CustomEvent('auth:session-expired'))
	}

	const contentType = response.headers.get('content-type') || ''
	if (!response.ok) {
		const errData = contentType.includes('application/json')
			? await response.json().catch(() => null)
			: null
		throw new ApiError(response.status, extractErrorMessage(errData, response.status), errData)
	}

	if (responseType === 'blob') {
		return response.blob()
	}

	return contentType.includes('application/json')
		? await response.json().catch(() => null)
		: null
}
