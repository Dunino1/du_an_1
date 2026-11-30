export function formatTaskStatus(status: 'TODO' | 'IN_PROGRESS' | 'COMPLETED'): string {
  return status.replace('_', ' ').toLowerCase().replace(/^\w/, (letter) => letter.toUpperCase())
}

export function formatTaskDate(value: string | null, includeTime = false): string {
  if (!value) return 'No deadline'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Invalid date'
  return date.toLocaleString('en-US', includeTime
    ? { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }
    : { month: 'short', day: 'numeric', year: 'numeric' })
}
