import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { AuthResponse, AuthUser } from '../types/api'
import { apiPost, SESSION_EXPIRED_EVENT, SESSION_STORAGE_KEY } from '../services/api'
import { AuthContext, type AuthSession } from './AuthContext'

function isAuthUser(value: unknown): value is AuthUser {
  if (typeof value !== 'object' || value === null) return false
  const user = value as Record<string, unknown>
  return (
    typeof user.id === 'number' &&
    typeof user.email === 'string' &&
    typeof user.displayName === 'string' &&
    Array.isArray(user.roles) &&
    user.roles.every((role: unknown) => typeof role === 'string')
  )
}

function readSession(): AuthSession | null {
  const stored = sessionStorage.getItem(SESSION_STORAGE_KEY)
  if (!stored) return null

  let value: unknown
  try {
    value = JSON.parse(stored)
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error
    sessionStorage.removeItem(SESSION_STORAGE_KEY)
    return null
  }

  if (typeof value !== 'object' || value === null) {
    sessionStorage.removeItem(SESSION_STORAGE_KEY)
    return null
  }

  const candidate = value as Record<string, unknown>
  const expiresAt = typeof candidate.expiresAt === 'string' ? Date.parse(candidate.expiresAt) : NaN
  if (
    typeof candidate.accessToken !== 'string' ||
    !Number.isFinite(expiresAt) ||
    expiresAt <= Date.now() ||
    !isAuthUser(candidate.user)
  ) {
    sessionStorage.removeItem(SESSION_STORAGE_KEY)
    return null
  }

  return {
    accessToken: candidate.accessToken,
    expiresAt: candidate.expiresAt as string,
    user: candidate.user,
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(readSession)

  const clearSession = useCallback(() => {
    sessionStorage.removeItem(SESSION_STORAGE_KEY)
    setSession(null)
  }, [])

  useEffect(() => {
    window.addEventListener(SESSION_EXPIRED_EVENT, clearSession)
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, clearSession)
  }, [clearSession])

  useEffect(() => {
    if (!session) return

    const expiresAt = Date.parse(session.expiresAt)
    const remaining = expiresAt - Date.now()
    const timeout = window.setTimeout(clearSession, Number.isFinite(remaining) ? Math.max(remaining, 0) : 0)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && Date.now() >= expiresAt) {
        clearSession()
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      window.clearTimeout(timeout)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [session, clearSession])

  const login = useCallback((response: AuthResponse) => {
    const nextSession: AuthSession = {
      accessToken: response.accessToken,
      expiresAt: response.expiresAt,
      user: response.user,
    }
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextSession))
    setSession(nextSession)
  }, [])

  const logout = useCallback(async () => {
    await apiPost<null>('/api/auth/logout')
    clearSession()
  }, [clearSession])

  const value = useMemo(() => ({ session, login, logout }), [session, login, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
