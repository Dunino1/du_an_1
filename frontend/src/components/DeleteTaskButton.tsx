import { LoaderCircle, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useToast } from '../notifications/useToast'
import { apiDelete } from '../services/api'

interface DeleteTaskButtonProps {
  taskId: number
  onDeleted: () => void
  compact?: boolean
}

export function DeleteTaskButton({ taskId, onDeleted, compact = false }: DeleteTaskButtonProps) {
  const { showToast } = useToast()
  const [isConfirming, setIsConfirming] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  async function handleDelete() {
    setErrorMessage('')
    setIsDeleting(true)
    try {
      await apiDelete<null>(`/api/tasks/${taskId}`)
      showToast('Task deleted successfully.')
      onDeleted()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to delete this task.'
      setErrorMessage(message)
      showToast(message, 'error')
    } finally {
      setIsDeleting(false)
      setIsConfirming(false)
    }
  }

  if (isConfirming) {
    return (
      <span className="inline-flex flex-wrap items-center gap-2">
        <span className="text-xs text-slate-500">Delete this task?</span>
        <button
          type="button"
          onClick={handleDelete}
          disabled={isDeleting}
          className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
        >
          {isDeleting && <LoaderCircle size={13} className="animate-spin" />}
          Confirm
        </button>
        <button
          type="button"
          onClick={() => setIsConfirming(false)}
          disabled={isDeleting}
          className="rounded-lg px-2 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100"
        >
          Cancel
        </button>
      </span>
    )
  }

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={() => {
          setErrorMessage('')
          setIsConfirming(true)
        }}
        aria-label="Delete task"
        className={`inline-flex items-center gap-2 rounded-lg text-sm font-medium text-rose-600 transition hover:bg-rose-50 ${
          compact ? 'p-2' : 'px-3 py-2'
        }`}
      >
        <Trash2 size={16} />
        {!compact && 'Delete'}
      </button>
      {errorMessage && <span role="alert" className="max-w-48 text-xs text-rose-600">{errorMessage}</span>}
    </span>
  )
}
