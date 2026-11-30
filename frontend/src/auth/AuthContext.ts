import { createContext } from 'react'
import type { AuthResponse, AuthUser } from '../types/api'

export interface AuthSession {
  accessToken: string
  expiresAt: string
  user: AuthUser
}

export interface AuthContextValue {
  session: AuthSession | null
  login: (response: AuthResponse) => void
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
