export function formatTaskStatus(status: 'TODO' | 'IN_PROGRESS' | 'COMPLETED'): string {
  return status.replace('_', ' ').toLowerCase().replace(/^\w/, (letter) => letter.toUpperCase())
}

export function formatTaskDate(value: string | null, includeTime = false): string {
  if (!value) return 'No deadline'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Invalid date'
  return new Intl.DateTimeFormat('vi-VN', includeTime
    ? { dateStyle: 'medium', timeStyle: 'short' }
    : { dateStyle: 'medium' }).format(date)
}

export function isTaskOverdue(
  deadline: string | null,
  status: 'TODO' | 'IN_PROGRESS' | 'COMPLETED',
  now: Date = new Date(),
): boolean {
  if (!deadline || status === 'COMPLETED') return false
  const deadlineTime = new Date(deadline).getTime()
  return Number.isFinite(deadlineTime) && deadlineTime < now.getTime()
}
