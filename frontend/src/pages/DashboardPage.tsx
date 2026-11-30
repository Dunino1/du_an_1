import { useEffect, useState } from 'react'
import {
  ArrowUpRight,
  CheckCircle2,
  CircleDashed,
  Clock3,
  ListTodo,
  LoaderCircle,
  Target,
  TriangleAlert,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { AppLayout } from '../components/AppLayout'
import { TaskDeadline } from '../components/TaskDeadline'
import { TaskPriorityBadge, TaskStatusBadge } from '../components/TaskBadges'
import { Link } from 'react-router-dom'
import { apiGet, ApiRequestError } from '../services/api'
import type { Task, TaskStatistics } from '../types/api'

interface DashboardData {
  statistics: TaskStatistics
  tasks: Task[]
}

const statisticCards: {
  key: keyof TaskStatistics
  label: string
  icon: LucideIcon
  color: string
  background: string
}[] = [
  { key: 'total', label: 'Total tasks', icon: ListTodo, color: 'text-indigo-600', background: 'bg-indigo-50' },
  { key: 'todo', label: 'To do', icon: CircleDashed, color: 'text-sky-600', background: 'bg-sky-50' },
  { key: 'inProgress', label: 'In progress', icon: Clock3, color: 'text-amber-600', background: 'bg-amber-50' },
  { key: 'completed', label: 'Completed', icon: CheckCircle2, color: 'text-emerald-600', background: 'bg-emerald-50' },
  { key: 'overdue', label: 'Overdue', icon: TriangleAlert, color: 'text-rose-600', background: 'bg-rose-50' },
]

export function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const controller = new AbortController()
    Promise.all([
      apiGet<TaskStatistics>('/api/tasks/statistics', controller.signal),
      apiGet<Task[]>('/api/tasks?page=0&size=5&sortBy=createdAt&direction=desc', controller.signal),
    ])
      .then(([statisticsResponse, tasksResponse]) => {
        setData({ statistics: statisticsResponse.data, tasks: tasksResponse.data })
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return
        if (error instanceof ApiRequestError && error.status === 401) return
        setErrorMessage(error instanceof Error ? error.message : 'Unable to load your dashboard.')
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })
    return () => controller.abort()
  }, [])

  return (
    <AppLayout
      pageTitle="Overview"
      pageDescription="A clear view of your tasks and what deserves your focus."
    >
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-indigo-700 to-violet-700 px-6 py-7 text-white shadow-xl shadow-indigo-900/10 sm:px-8 sm:py-9">
        <div className="absolute -right-16 -top-32 size-80 rounded-full border-[48px] border-white/[0.06]" />
        <div className="absolute -bottom-40 right-44 size-72 rounded-full bg-violet-400/20 blur-3xl" />
        <div className="relative max-w-2xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-indigo-50 ring-1 ring-white/10">
            <Target size={14} />
            Your personal workspace
          </div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Good work starts with a clear next step.</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-indigo-100/80">
            Check in on your progress, then give your attention to one meaningful task at a time.
          </p>
        </div>
        <div className="relative mt-7 flex flex-wrap items-center gap-4">
          <Link
            to="/tasks/new"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
          >
            Create a task <ArrowUpRight size={16} />
          </Link>
          <Link to="/tasks" className="text-sm font-medium text-indigo-100/90 hover:text-white">
            View all tasks
          </Link>
        </div>
      </section>

      <section className="mt-8" aria-labelledby="statistics-title">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 id="statistics-title" className="text-base font-semibold text-slate-900">Your progress</h2>
            <p className="mt-1 text-sm text-slate-500">
              Overdue overlaps with current status; completed tasks are never overdue.
            </p>
          </div>
        </div>
        {errorMessage && (
          <div role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {errorMessage}
          </div>
        )}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
          {statisticCards.map(({ key, label, icon: Icon, color, background }) => (
            <article key={key} className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-900/[0.02] sm:p-5">
              <div className={`grid size-10 place-items-center rounded-xl ${background} ${color}`}>
                <Icon size={19} />
              </div>
              <p className="mt-5 text-2xl font-semibold tracking-tight text-slate-900">
                {isLoading ? (
                  <span className="inline-block h-7 w-10 animate-pulse rounded bg-slate-100" />
                ) : data ? (
                  data.statistics[key]
                ) : (
                  '—'
                )}
              </p>
              <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">{label}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-8 rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.02]" aria-labelledby="recent-tasks-title">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
          <div>
            <h2 id="recent-tasks-title" className="text-base font-semibold text-slate-900">Recently created</h2>
            <p className="mt-1 text-xs text-slate-500">The latest additions to your task list.</p>
          </div>
          {isLoading && <LoaderCircle size={18} className="animate-spin text-slate-400" aria-label="Loading tasks" />}
        </div>
        {data?.tasks.length ? (
          <div className="divide-y divide-slate-100">
            {data.tasks.map((task) => (
              <article key={task.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <div className="min-w-0">
                  <Link to={`/tasks/${task.id}`} className="block truncate text-sm font-medium text-slate-800 hover:text-indigo-700">
                    {task.title}
                  </Link>
                  <p className="mt-1 line-clamp-2 whitespace-pre-line text-xs leading-5 text-slate-500">
                    {task.description || 'No description'}
                  </p>
                  <p className="mt-1 text-xs">
                    <TaskDeadline deadline={task.deadline} status={task.status} />
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <TaskStatusBadge status={task.status} />
                  <TaskPriorityBadge priority={task.priority} />
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="px-6 py-12 text-center">
            <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
              <ListTodo size={22} />
            </div>
            <h3 className="mt-4 text-sm font-semibold text-slate-800">
              {isLoading
                ? 'Loading your tasks'
                : errorMessage
                  ? 'Could not load tasks'
                  : 'Your task list is ready'}
            </h3>
            <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
              {isLoading
                ? 'Your latest tasks will appear here.'
                : errorMessage
                  ? 'Check your connection to the API, then refresh this page.'
                  : 'Create a task in the next step to see it on your dashboard.'}
            </p>
          </div>
        )}
      </section>
    </AppLayout>
  )
}
