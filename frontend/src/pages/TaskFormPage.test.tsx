import { cleanup, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Route, Routes } from 'react-router-dom'
import type { ApiEnvelope, Task } from '../types/api'
import { renderWithAuth } from '../test/testUtils'
import { TaskDetailPage } from './TaskDetailPage'
import { TaskFormPage } from './TaskFormPage'

const task: Task = {
  id: 9,
  title: 'Prepare portfolio demo',
  description: 'Run through the task workflow',
  status: 'TODO',
  priority: 'MEDIUM',
  deadline: null,
  createdAt: '2026-11-20T11:00:00',
  updatedAt: '2026-11-20T11:00:00',
}

function envelope<T>(data: T): ApiEnvelope<T> {
  return { success: true, data, meta: null, error: null }
}

function jsonResponse<T>(body: ApiEnvelope<T>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

const fetchMock = vi.fn<typeof fetch>()

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  cleanup()
  sessionStorage.clear()
  vi.unstubAllGlobals()
})

describe('TaskFormPage', () => {
  it('creates a task using the backend request shape', async () => {
    const user = userEvent.setup()
    fetchMock.mockResolvedValue(jsonResponse(envelope({ ...task, id: 10 }), 201))
    renderWithAuth(<TaskFormPage mode="create" />)

    await user.type(screen.getByRole('textbox', { name: /Title/ }), '  Plan release  ')
    await user.selectOptions(screen.getByRole('combobox', { name: 'Priority' }), 'HIGH')
    await user.type(screen.getByLabelText(/Deadline/), '2026-11-27T09:30')
    await user.click(screen.getByRole('button', { name: 'Create task' }))

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1))
    expect(screen.getByRole('status')).toHaveTextContent('Task created successfully.')
    expect(fetchMock.mock.calls[0][0]).toBe('/api/tasks')
    expect(fetchMock.mock.calls[0][1]?.method).toBe('POST')
    expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toEqual({
      title: 'Plan release',
      description: null,
      priority: 'HIGH',
      deadline: '2026-11-27T09:30',
    })
  })

  it('shows the created task after navigating to its detail page', async () => {
    const user = userEvent.setup()
    fetchMock
      .mockResolvedValueOnce(jsonResponse(envelope({ ...task, id: 10 }), 201))
      .mockResolvedValueOnce(jsonResponse(envelope({ ...task, id: 10 })))

    renderWithAuth(
      <Routes>
        <Route path="/tasks/new" element={<TaskFormPage mode="create" />} />
        <Route path="/tasks/:id" element={<TaskDetailPage />} />
      </Routes>,
      '/tasks/new',
    )

    await user.type(screen.getByRole('textbox', { name: /Title/ }), task.title)
    await user.click(screen.getByRole('button', { name: 'Create task' }))

    expect(await screen.findByRole('heading', { name: task.title })).toBeInTheDocument()
    expect(screen.getByText('Description')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(fetchMock.mock.calls[1][0]).toBe('/api/tasks/10')
  })

  it('loads and updates an existing task including its status', async () => {
    const user = userEvent.setup()
    fetchMock
      .mockResolvedValueOnce(jsonResponse(envelope(task)))
      .mockResolvedValueOnce(jsonResponse(envelope({ ...task, status: 'COMPLETED' })))

    renderWithAuth(
      <Routes>
        <Route path="/tasks/:id/edit" element={<TaskFormPage mode="edit" />} />
      </Routes>,
      '/tasks/9/edit',
    )

    expect(await screen.findByDisplayValue(task.title)).toBeInTheDocument()
    await user.selectOptions(screen.getByRole('combobox', { name: 'Status' }), 'COMPLETED')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))
    expect(fetchMock.mock.calls[1][0]).toBe('/api/tasks/9')
    expect(fetchMock.mock.calls[1][1]?.method).toBe('PUT')
    expect(JSON.parse(String(fetchMock.mock.calls[1][1]?.body))).toMatchObject({
      title: task.title,
      status: 'COMPLETED',
      priority: 'MEDIUM',
      deadline: null,
    })
  })
})
