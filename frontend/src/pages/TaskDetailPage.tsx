import { useEffect, useState } from 'react'
import { ArrowLeft, CalendarDays, Clock3, LoaderCircle, SquarePen } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AppLayout } from '../components/AppLayout'
import { DeleteTaskButton } from '../components/DeleteTaskButton'
import { TaskPriorityBadge, TaskStatusBadge } from '../components/TaskBadges'
import { apiGet, ApiRequestError } from '../services/api'
import type { Task } from '../types/api'
import { formatTaskDate } from '../utils/taskFormatters'

function parseTaskId(value: string | undefined): number | null {
  if (!value || !/^[1-9]\d*$/.test(value)) return null
  const id = Number(value)
  return Number.isSafeInteger(id) ? id : null
}

export function TaskDetailPage() {
  const { id: routeId } = useParams()
  const taskId = parseTaskId(routeId)
  const navigate = useNavigate()
  const [task, setTask] = useState<Task | null>(null)
  const [errorMessage, setErrorMessage] = useState(
    taskId === null ? 'The task ID in this URL is invalid.' : '',
  )
  const [isLoading, setIsLoading] = useState(taskId !== null)

  useEffect(() => {
    if (taskId === null) return
    const controller = new AbortController()
    apiGet<Task>(`/api/tasks/${taskId}`, controller.signal)
      .then(({ data }) => setTask(data))
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return
        if (error instanceof ApiRequestError && error.status === 401) return
        setErrorMessage(error instanceof Error ? error.message : 'Unable to load this task.')
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })
    return () => controller.abort()
  }, [taskId])

  return (
    <AppLayout pageTitle="Task details" pageDescription="Review the task and update its progress.">
      <Link to="/tasks" className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-700">
        <ArrowLeft size={16} />
        Back to tasks
      </Link>
      {isLoading ? (
        <div className="flex items-center gap-2 py-16 text-sm text-slate-500">
          <LoaderCircle size={18} className="animate-spin" />
          Loading task…
        </div>
      ) : errorMessage || !task ? (
        <section className="max-w-2xl rounded-2xl border border-rose-200 bg-rose-50 p-6">
          <h1 className="font-semibold text-rose-800">Could not open this task</h1>
          <p role="alert" className="mt-2 text-sm text-rose-700">{errorMessage || 'This task was not found.'}</p>
          <Link to="/tasks" className="mt-4 inline-block text-sm font-semibold text-rose-800 underline underline-offset-2">
            Return to tasks
          </Link>
        </section>
      ) : (
        <article className="max-w-4xl overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.02]">
          <div className="border-b border-slate-100 px-5 py-6 sm:px-8 sm:py-8">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <TaskStatusBadge status={task.status} />
              <TaskPriorityBadge priority={task.priority} />
            </div>
            <h1 className="break-words text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">{task.title}</h1>
            <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
              <CalendarDays size={16} />
              {task.deadline ? `Due ${formatTaskDate(task.deadline, true)}` : 'No deadline set'}
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link
                to={`/tasks/${task.id}/edit`}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <SquarePen size={16} />
                Edit task
              </Link>
              <DeleteTaskButton taskId={task.id} onDeleted={() => navigate('/tasks', { replace: true })} />
            </div>
          </div>
          <div className="grid gap-8 px-5 py-6 sm:grid-cols-[1fr_220px] sm:px-8">
            <section>
              <h2 className="text-sm font-semibold text-slate-800">Description</h2>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                {task.description || 'No description has been added.'}
              </p>
            </section>
            <aside className="space-y-4 sm:border-l sm:border-slate-100 sm:pl-6">
              <div>
                <p className="text-xs font-medium text-slate-400">Created</p>
                <p className="mt-1 flex items-center gap-2 text-sm text-slate-700">
                  <Clock3 size={15} className="text-slate-400" />
                  {formatTaskDate(task.createdAt, true)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-400">Last updated</p>
                <p className="mt-1 flex items-center gap-2 text-sm text-slate-700">
                  <Clock3 size={15} className="text-slate-400" />
                  {formatTaskDate(task.updatedAt, true)}
                </p>
              </div>
            </aside>
          </div>
        </article>
      )}
    </AppLayout>
  )
}
