export function formatPrice(grosze) {
	const value = Number(grosze ?? 0) / 100
	return new Intl.NumberFormat('pl-PL', {
		style: 'currency',
		currency: 'PLN',
	}).format(value)
}

export function formatDate(value) {
	if (!value) return '—'
	const date = new Date(value)
	if (Number.isNaN(date.getTime())) return '—'
	return new Intl.DateTimeFormat('pl-PL', {
		year: 'numeric',
		month: '2-digit',
		day: '2-digit',
	}).format(date)
}

export function formatLicenseExpiry(value) {
	if (!value) return 'Dożywotnia (bezterminowa)'
	return formatDate(value)
}

export function formatDateTime(value) {
	if (!value) return '—'
	const date = new Date(value)
	if (Number.isNaN(date.getTime())) return '—'
	return new Intl.DateTimeFormat('pl-PL', {
		year: 'numeric',
		month: '2-digit',
		day: '2-digit',
		hour: '2-digit',
		minute: '2-digit',
	}).format(date)
}

export function formatFileSize(bytes) {
	if (bytes === null || bytes === undefined) return '—'
	const num = Number(bytes)
	if (Number.isNaN(num) || num <= 0) return '0 KB'
	if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`
	return `${(num / (1024 * 1024)).toFixed(2)} MB`
}

export function getErrorMessage(error, fallback = 'Wystąpił nieoczekiwany błąd.') {
	if (!error) return fallback
	if (typeof error === 'string') return error
	if (error.message) return error.message
	return fallback
}

export const LICENSE_STATUS_META = {
	free: { label: 'Wolna', variant: 'info' },
	occupied: { label: 'Zajęta', variant: 'success' },
	needs_refresh: { label: 'Wymaga odświeżenia', variant: 'warning' },
}

export const ORDER_STATUS_META = {
	pending: { label: 'Oczekuje na płatność', variant: 'warning' },
	approved: { label: 'Oczekuje na płatność', variant: 'info' },
	paid: { label: 'Opłacone (licencje przyznane)', variant: 'success' },
	rejected: { label: 'Odrzucone', variant: 'danger' },
	cancelled: { label: 'Anulowane', variant: 'neutral' },
}

export const TICKET_STATUS_META = {
	open: { label: 'Otwarte', variant: 'info' },
	in_progress: { label: 'W trakcie', variant: 'warning' },
	waiting_for_user: { label: 'Oczekuje na odpowiedź', variant: 'warning' },
	closed: { label: 'Zamknięte', variant: 'neutral' },
}

export const TICKET_PRIORITY_META = {
	low: { label: 'Niski', variant: 'neutral' },
	normal: { label: 'Normalny', variant: 'info' },
	high: { label: 'Wysoki', variant: 'warning' },
	urgent: { label: 'Pilny', variant: 'danger' },
}

export const EMAIL_STATUS_META = {
	sent: { label: 'Wysłany', variant: 'success' },
	pending: { label: 'Oczekujący', variant: 'warning' },
	failed: { label: 'Błąd', variant: 'danger' },
}
