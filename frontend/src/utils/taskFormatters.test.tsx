import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { TaskDeadline } from '../components/TaskDeadline'
import { formatTaskDate, isTaskOverdue } from './taskFormatters'

afterEach(cleanup)

describe('task date formatting and overdue rules', () => {
  const now = new Date('2026-11-30T12:00:00')
  const pastDeadline = '2026-11-24T09:00:00'

  it('counts overdue open tasks but never completed tasks', () => {
    expect(isTaskOverdue(pastDeadline, 'TODO', now)).toBe(true)
    expect(isTaskOverdue(pastDeadline, 'IN_PROGRESS', now)).toBe(true)
    expect(isTaskOverdue(pastDeadline, 'COMPLETED', now)).toBe(false)
    expect(isTaskOverdue('2026-12-01T09:00:00', 'TODO', now)).toBe(false)
    expect(isTaskOverdue(null, 'TODO', now)).toBe(false)
    expect(isTaskOverdue('not-a-date', 'TODO', now)).toBe(false)
  })

  it('uses the same Vietnamese date locale with or without the time', () => {
    const date = new Date(pastDeadline)
    expect(formatTaskDate(pastDeadline)).toBe(
      new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium' }).format(date),
    )
    expect(formatTaskDate(pastDeadline, true)).toBe(
      new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(date),
    )
  })

  it('marks a late task as overdue but not a completed task', () => {
    const { rerender } = render(
      <TaskDeadline deadline={pastDeadline} status="TODO" now={now} />,
    )
    expect(screen.getByText('Overdue')).toBeInTheDocument()

    rerender(<TaskDeadline deadline={pastDeadline} status="COMPLETED" now={now} />)
    expect(screen.queryByText('Overdue')).not.toBeInTheDocument()
  })
})
