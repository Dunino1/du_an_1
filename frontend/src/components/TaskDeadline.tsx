import { AlertTriangle, CalendarDays } from 'lucide-react'
import type { Task } from '../types/api'
import { formatTaskDate, isTaskOverdue } from '../utils/taskFormatters'

interface TaskDeadlineProps {
  deadline: string | null
  status: Task['status']
  includeTime?: boolean
  now?: Date
}

export function TaskDeadline({
  deadline,
  status,
  includeTime = false,
  now,
}: TaskDeadlineProps) {
  const overdue = isTaskOverdue(deadline, status, now)

  if (!deadline) {
    return <span className="text-slate-500">No deadline</span>
  }

  return (
    <span className={`inline-flex flex-wrap items-center gap-x-1.5 gap-y-1 ${overdue ? 'text-rose-700' : 'text-slate-500'}`}>
      {overdue ? <AlertTriangle size={14} aria-hidden="true" /> : <CalendarDays size={14} aria-hidden="true" />}
      <span>{formatTaskDate(deadline, includeTime)}</span>
      {overdue && (
        <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-rose-700">
          Overdue
        </span>
      )}
    </span>
  )
}
