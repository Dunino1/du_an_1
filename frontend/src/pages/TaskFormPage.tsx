import { useEffect, useState, type FormEvent } from 'react'
import { ArrowLeft, LoaderCircle, Save } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AppLayout } from '../components/AppLayout'
import { apiGet, apiPost, apiPut } from '../services/api'
import { useToast } from '../notifications/useToast'
import type { Task, TaskPriority, TaskStatus } from '../types/api'

interface TaskFormValues {
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  deadline: string
}

const EMPTY_FORM: TaskFormValues = {
  title: '',
  description: '',
  status: 'TODO',
  priority: 'MEDIUM',
  deadline: '',
}

function parseTaskId(value: string | undefined): number | null {
  if (!value || !/^[1-9]\d*$/.test(value)) return null
  const id = Number(value)
  return Number.isSafeInteger(id) ? id : null
}

interface TaskFormPageProps {
  mode: 'create' | 'edit'
}

export function TaskFormPage({ mode }: TaskFormPageProps) {
  const { id: routeId } = useParams()
  const taskId = parseTaskId(routeId)
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [form, setForm] = useState<TaskFormValues>(EMPTY_FORM)
  const [errorMessage, setErrorMessage] = useState('')
  const [hasLoadError, setHasLoadError] = useState(false)
  const [isLoading, setIsLoading] = useState(mode === 'edit' && taskId !== null)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (mode !== 'edit' || taskId === null) return
    const controller = new AbortController()
    apiGet<Task>(`/api/tasks/${taskId}`, controller.signal)
      .then(({ data }) => {
        setForm({
          title: data.title,
          description: data.description ?? '',
          status: data.status,
          priority: data.priority,
          deadline: data.deadline ? data.deadline.slice(0, 16) : '',
        })
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return
        setHasLoadError(true)
        setErrorMessage(error instanceof Error ? error.message : 'Unable to load this task.')
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })
    return () => controller.abort()
  }, [mode, taskId])

  function updateForm<K extends keyof TaskFormValues>(key: K, value: TaskFormValues[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')
    setIsSaving(true)
    const content = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      priority: form.priority,
      deadline: form.deadline || null,
    }

    try {
      if (mode === 'create') {
        const { data } = await apiPost<Task>('/api/tasks', content)
        showToast('Task created successfully.')
        navigate(`/tasks/${data.id}`)
      } else {
        if (taskId === null) {
          setErrorMessage('The task ID in this URL is invalid.')
          return
        }
        const { data } = await apiPut<Task>(`/api/tasks/${taskId}`, {
          ...content,
          status: form.status,
        })
        showToast('Task updated successfully.')
        navigate(`/tasks/${data.id}`)
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to save this task.'
      setErrorMessage(message)
      showToast(message, 'error')
    } finally {
      setIsSaving(false)
    }
  }

  const isEditing = mode === 'edit'
  const invalidEditId = isEditing && taskId === null

  return (
    <AppLayout
      pageTitle={isEditing ? 'Edit task' : 'New task'}
      pageDescription={isEditing ? 'Update the details and status of this task.' : 'Capture the next thing you want to get done.'}
    >
      <Link to="/tasks" className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-700">
        <ArrowLeft size={16} />
        Back to tasks
      </Link>
      <section className="max-w-3xl rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.02] sm:p-8">
        <div className="mb-6">
          <h1 className="text-xl font-semibold text-slate-900">{isEditing ? 'Edit task details' : 'Create a task'}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {isEditing ? 'Keep the task information and status up to date.' : 'Add a title, then choose a priority and optional deadline.'}
          </p>
        </div>

        {errorMessage && (
          <div role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {errorMessage}
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center gap-2 py-10 text-sm text-slate-500">
            <LoaderCircle size={17} className="animate-spin" />
            Loading task…
          </div>
        ) : invalidEditId ? (
          <p className="py-6 text-sm text-rose-600">The task ID in this URL is invalid.</p>
        ) : hasLoadError && isEditing ? (
          <Link to="/tasks" className="text-sm font-semibold text-indigo-700 hover:underline">Return to tasks</Link>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Title <span className="text-rose-500">*</span></span>
              <input
                type="text"
                name="title"
                value={form.title}
                onChange={(event) => updateForm('title', event.target.value)}
                maxLength={150}
                required
                placeholder="e.g. Prepare the sprint review"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm text-slate-800 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
              />
              <span className="mt-1 block text-right text-xs text-slate-400">{form.title.length}/150</span>
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Description</span>
              <textarea
                name="description"
                value={form.description}
                onChange={(event) => updateForm('description', event.target.value)}
                maxLength={5000}
                rows={5}
                placeholder="Add context, notes, or a checklist…"
                className="w-full resize-y rounded-xl border border-slate-200 px-3.5 py-3 text-sm leading-6 text-slate-800 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
              />
              <span className="mt-1 block text-right text-xs text-slate-400">{form.description.length}/5000</span>
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Priority</span>
                <select
                  value={form.priority}
                  onChange={(event) => updateForm('priority', event.target.value as TaskPriority)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>
              </label>
              {isEditing && (
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-700">Status</span>
                  <select
                    value={form.status}
                    onChange={(event) => updateForm('status', event.target.value as TaskStatus)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                  >
                    <option value="TODO">To do</option>
                    <option value="IN_PROGRESS">In progress</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                </label>
              )}
              <label className="block sm:col-span-2">
                <span className="mb-2 block text-sm font-medium text-slate-700">Deadline <span className="font-normal text-slate-400">(optional)</span></span>
                <input
                  type="datetime-local"
                  value={form.deadline}
                  onChange={(event) => updateForm('deadline', event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 sm:max-w-sm"
                />
              </label>
            </div>
            <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-5">
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/15 hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving ? <LoaderCircle size={17} className="animate-spin" /> : <Save size={17} />}
                {isEditing ? 'Save changes' : 'Create task'}
              </button>
              <Link to="/tasks" className="inline-flex items-center justify-center rounded-xl px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100">
                Cancel
              </Link>
            </div>
          </form>
        )}
      </section>
    </AppLayout>
  )
}
