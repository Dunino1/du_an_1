import { cleanup, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ApiEnvelope, Task } from '../types/api'
import { TasksPage } from './TasksPage'
import { renderWithAuth } from '../test/testUtils'

const task: Task = {
  id: 7,
  title: 'Review release notes',
  description: 'Check the final changes',
  status: 'IN_PROGRESS',
  priority: 'HIGH',
  deadline: '2026-11-25T09:30:00',
  createdAt: '2026-11-20T11:00:00',
  updatedAt: '2026-11-21T12:00:00',
}

function envelope<T>(data: T, page = 0, totalPages = 2): ApiEnvelope<T> {
  return {
    success: true,
    data,
    meta: {
      page,
      size: 10,
      totalElements: 11,
      totalPages,
      last: page === totalPages - 1,
    },
    error: null,
  }
}

function jsonResponse<T>(body: ApiEnvelope<T>): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
}

const fetchMock = vi.fn<typeof fetch>()

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock)
  fetchMock.mockImplementation(async () => jsonResponse(envelope([task])))
})

afterEach(() => {
  cleanup()
  sessionStorage.clear()
  vi.unstubAllGlobals()
})

describe('TasksPage', () => {
  it('sends filters and sorting to the API and follows server pagination', async () => {
    const user = userEvent.setup()
    renderWithAuth(<TasksPage />)

    expect(await screen.findByText(task.title)).toBeInTheDocument()
    expect(new Headers(fetchMock.mock.calls[0][1]?.headers).get('Authorization')).toBe(
      'Bearer test-access-token',
    )

    await user.selectOptions(screen.getByRole('combobox', { name: 'Status' }), 'IN_PROGRESS')
    await user.selectOptions(screen.getByRole('combobox', { name: 'Priority' }), 'HIGH')
    await user.selectOptions(screen.getByRole('combobox', { name: 'Sort by' }), 'deadline')
    await user.selectOptions(screen.getByRole('combobox', { name: 'Direction' }), 'asc')
    await user.click(screen.getByRole('button', { name: 'Apply filters' }))

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))
    await user.type(screen.getByRole('searchbox', { name: 'Title' }), 'release')
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3))
    const filteredUrl = String(fetchMock.mock.calls[2][0])
    expect(filteredUrl).toContain('keyword=release')
    expect(filteredUrl).toContain('status=IN_PROGRESS')
    expect(filteredUrl).toContain('priority=HIGH')
    expect(filteredUrl).toContain('sortBy=deadline')
    expect(filteredUrl).toContain('direction=asc')
    expect(filteredUrl).toContain('page=0')

    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(await screen.findByText('Page 2 of 2')).toBeInTheDocument()
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(4))
    expect(String(fetchMock.mock.calls[3][0])).toContain('page=1')
  })

  it('searches after the user pauses typing', async () => {
    const user = userEvent.setup()
    renderWithAuth(<TasksPage />)
    expect(await screen.findByText(task.title)).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(1)

    await user.type(screen.getByRole('searchbox', { name: 'Title' }), 'java')
    expect(fetchMock).toHaveBeenCalledTimes(1)

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2), { timeout: 1500 })
    expect(String(fetchMock.mock.calls[1][0])).toContain('keyword=java')
  })

  it('deletes only after explicit confirmation and reloads the list', async () => {
    const user = userEvent.setup()
    fetchMock
      .mockResolvedValueOnce(jsonResponse(envelope([task], 0, 1)))
      .mockResolvedValueOnce(jsonResponse(envelope(null, 0, 1)))
      .mockResolvedValueOnce(jsonResponse(envelope([], 0, 0)))

    renderWithAuth(<TasksPage />)
    expect(await screen.findByText(task.title)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Delete task' }))
    expect(screen.getByText('Delete this task?')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Confirm' }))

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3))
    expect(fetchMock.mock.calls[1][1]?.method).toBe('DELETE')
    await waitFor(() => expect(screen.queryByText(task.title)).not.toBeInTheDocument())
    expect(screen.getByRole('status')).toHaveTextContent('Task deleted successfully.')
  })
})
