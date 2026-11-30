import type { Task } from '../types/api'
import { formatTaskStatus } from '../utils/taskFormatters'

const statusStyles: Record<Task['status'], string> = {
  TODO: 'bg-slate-100 text-slate-600',
  IN_PROGRESS: 'bg-amber-50 text-amber-700',
  COMPLETED: 'bg-emerald-50 text-emerald-700',
}

const priorityStyles: Record<Task['priority'], string> = {
  LOW: 'bg-sky-50 text-sky-700',
  MEDIUM: 'bg-violet-50 text-violet-700',
  HIGH: 'bg-rose-50 text-rose-700',
}

export function TaskStatusBadge({ status }: { status: Task['status'] }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusStyles[status]}`}>
      {formatTaskStatus(status)}
    </span>
  )
}

export function TaskPriorityBadge({ priority }: { priority: Task['priority'] }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${priorityStyles[priority]}`}>
      {priority.charAt(0) + priority.slice(1).toLowerCase()}
    </span>
  )
}
