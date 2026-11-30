import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './AuthProvider'
import { ProtectedRoute } from '../components/ProtectedRoute'
import { ToastProvider } from '../notifications/ToastProvider'
import { apiGet, SESSION_STORAGE_KEY } from '../services/api'
import type { ApiEnvelope } from '../types/api'

function applicationRoutes() {
  return (
    <MemoryRouter initialEntries={['/tasks']}>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route
              path="/tasks"
              element={
                <ProtectedRoute>
                  <p>Private task list</p>
                </ProtectedRoute>
              }
            />
            <Route path="/login" element={<p>Login page</p>} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </MemoryRouter>
  )
}

function setSession(expiresAt: string) {
  sessionStorage.setItem(
    SESSION_STORAGE_KEY,
    JSON.stringify({
      accessToken: 'test-token',
      expiresAt,
      user: {
        id: 1,
        email: 'tester@example.com',
        displayName: 'Test User',
        roles: ['USER'],
      },
    }),
  )
}

afterEach(() => {
  cleanup()
  sessionStorage.clear()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('AuthProvider', () => {
  it('redirects protected routes to login as soon as the token expires', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-30T12:00:00'))
    setSession(new Date(Date.now() + 60_000).toISOString())

    render(applicationRoutes())
    expect(screen.getByText('Private task list')).toBeInTheDocument()

    await act(async () => {
      await vi.advanceTimersByTimeAsync(60_000)
    })

    expect(screen.getByText('Login page')).toBeInTheDocument()
    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).toBeNull()
  })

  it('clears the session and redirects when an API returns an empty 401 response', async () => {
    setSession(new Date(Date.now() + 60_000).toISOString())
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockResolvedValue(new Response('', { status: 401 })),
    )

    render(applicationRoutes())
    expect(screen.getByText('Private task list')).toBeInTheDocument()

    await act(async () => {
      await expect(apiGet<ApiEnvelope<null>>('/api/tasks')).rejects.toMatchObject({
        status: 401,
      })
    })

    expect(screen.getByText('Login page')).toBeInTheDocument()
    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).toBeNull()
  })

  it('redirects users who open protected paths without a session', () => {
    render(applicationRoutes())

    expect(screen.getByText('Login page')).toBeInTheDocument()
  })
})
