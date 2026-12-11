import { useContext } from 'react'
import { AuthContext } from '../context/authContextValue'

export function useAuth() {
	const ctx = useContext(AuthContext)
	if (!ctx) {
		throw new Error('useAuth musi być używany wewnątrz AuthProvider')
	}
	return ctx
}
