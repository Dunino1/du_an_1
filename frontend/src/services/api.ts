import type { ApiEnvelope } from '../types/api'

export const SESSION_STORAGE_KEY = 'task-manager.session'
export const SESSION_EXPIRED_EVENT = 'task-manager:session-expired'

export class ApiRequestError extends Error {
  readonly status: number
  readonly code: string

  constructor(message: string, status: number, code: string) {
    super(message)
    this.name = 'ApiRequestError'
    this.status = status
    this.code = code
  }
}

interface RequestOptions extends RequestInit {
  body?: string
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<ApiEnvelope<T>> {
  const headers = new Headers(options.headers)
  headers.set('Accept', 'application/json')
  if (options.body) {
    headers.set('Content-Type', 'application/json')
  }

  const storedSession = sessionStorage.getItem(SESSION_STORAGE_KEY)
  if (storedSession) {
    const session = JSON.parse(storedSession) as { accessToken?: string }
    if (session.accessToken) {
      headers.set('Authorization', `Bearer ${session.accessToken}`)
    }
  }

  let response: Response
  try {
    response = await fetch(path, { ...options, headers })
  } catch (error) {
    if (!(error instanceof TypeError)) throw error
    throw new ApiRequestError(
      'Cannot reach the API. Start the backend and try again.',
      0,
      'API_UNAVAILABLE',
    )
  }

  const responseBody = await response.text()
  let envelope: ApiEnvelope<T>
  try {
    envelope = JSON.parse(responseBody) as ApiEnvelope<T>
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error
    throw new ApiRequestError(
      `The API returned an unreadable response (HTTP ${response.status}). Check that the backend is running.`,
      response.status,
      'INVALID_API_RESPONSE',
    )
  }
  if (!response.ok || !envelope.success) {
    if (response.status === 401) {
      sessionStorage.removeItem(SESSION_STORAGE_KEY)
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT))
    }
    throw new ApiRequestError(
      envelope.error?.message ?? 'The request could not be completed.',
      response.status,
      envelope.error?.code ?? 'REQUEST_FAILED',
    )
  }

  return envelope
}

export function apiGet<T>(path: string, signal?: AbortSignal): Promise<ApiEnvelope<T>> {
  return apiRequest<T>(path, { method: 'GET', signal })
}

export function apiPost<T>(path: string, body?: unknown): Promise<ApiEnvelope<T>> {
  return apiRequest<T>(path, {
    method: 'POST',
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })
}

export function apiPut<T>(path: string, body: unknown): Promise<ApiEnvelope<T>> {
  return apiRequest<T>(path, { method: 'PUT', body: JSON.stringify(body) })
}

export function apiDelete<T>(path: string): Promise<ApiEnvelope<T>> {
  return apiRequest<T>(path, { method: 'DELETE' })
}
