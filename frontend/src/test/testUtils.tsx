import type { ReactNode } from 'react'
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '../auth/AuthProvider'
import { SESSION_STORAGE_KEY } from '../services/api'
import { ToastProvider } from '../notifications/ToastProvider'

export function renderWithAuth(ui: ReactNode, initialEntry = '/tasks') {
  sessionStorage.setItem(
    SESSION_STORAGE_KEY,
    JSON.stringify({
      accessToken: 'test-access-token',
      expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
      user: {
        id: 1,
        email: 'tester@example.com',
        displayName: 'Test User',
        roles: ['USER'],
      },
    }),
  )

  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <AuthProvider>
        <ToastProvider>{ui}</ToastProvider>
      </AuthProvider>
    </MemoryRouter>,
  )
}
