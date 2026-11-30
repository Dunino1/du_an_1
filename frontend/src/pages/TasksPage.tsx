import { useEffect, useState, type FormEvent } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  Search,
  SlidersHorizontal,
  SquarePen,
  Plus,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { AppLayout } from '../components/AppLayout'
import { DeleteTaskButton } from '../components/DeleteTaskButton'
import { TaskDeadline } from '../components/TaskDeadline'
import { TaskPriorityBadge, TaskStatusBadge } from '../components/TaskBadges'
import { apiGet, ApiRequestError } from '../services/api'
import type { PageMetadata, Task } from '../types/api'

interface TaskFilters {
  keyword: string
  status: string
  priority: string
  sortBy: 'createdAt' | 'deadline'
  direction: 'asc' | 'desc'
}

interface TaskPageData {
  tasks: Task[]
  meta: PageMetadata
}

const EMPTY_FILTERS: TaskFilters = {
  keyword: '',
  status: '',
  priority: '',
  sortBy: 'createdAt',
  direction: 'desc',
}

const PAGE_SIZE = 10

export function TasksPage() {
  const [draftFilters, setDraftFilters] = useState<TaskFilters>(EMPTY_FILTERS)
  const [filters, setFilters] = useState<TaskFilters>(EMPTY_FILTERS)
  const [page, setPage] = useState(0)
  const [pageData, setPageData] = useState<TaskPageData | null>(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [reloadVersion, setReloadVersion] = useState(0)

  useEffect(() => {
    const keyword = draftFilters.keyword.trim()
    if (keyword === filters.keyword) return

    const timeout = window.setTimeout(() => {
      setErrorMessage('')
      setIsLoading(true)
      setPage(0)
      setFilters((current) => ({ ...current, keyword }))
    }, 300)

    return () => window.clearTimeout(timeout)
  }, [draftFilters.keyword, filters.keyword])

  useEffect(() => {
    const controller = new AbortController()
    const params = new URLSearchParams({
      page: String(page),
      size: String(PAGE_SIZE),
      sortBy: filters.sortBy,
      direction: filters.direction,
    })
    if (filters.keyword.trim()) params.set('keyword', filters.keyword.trim())
    if (filters.status) params.set('status', filters.status)
    if (filters.priority) params.set('priority', filters.priority)

    apiGet<Task[]>(`/api/tasks?${params.toString()}`, controller.signal)
      .then((response) => {
        if (!response.meta) {
          throw new ApiRequestError('The tasks response is missing pagination metadata.', 200, 'INVALID_PAGE_RESPONSE')
        }
        if (page >= response.meta.totalPages && page > 0) {
          setPage(Math.max(response.meta.totalPages - 1, 0))
          return
        }
        setPageData({ tasks: response.data, meta: response.meta })
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return
        if (error instanceof ApiRequestError && error.status === 401) return
        setPageData(null)
        setErrorMessage(error instanceof Error ? error.message : 'Unable to load tasks.')
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [filters, page, reloadVersion])

  function updateDraft<K extends keyof TaskFilters>(key: K, value: TaskFilters[K]) {
    setDraftFilters((current) => ({ ...current, [key]: value }))
  }

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')
    setPage(0)
    setIsLoading(true)
    setFilters({ ...draftFilters })
  }

  function resetFilters() {
    setDraftFilters(EMPTY_FILTERS)
    setFilters({ ...EMPTY_FILTERS })
    setPage(0)
    setErrorMessage('')
    setIsLoading(true)
    setReloadVersion((version) => version + 1)
  }

  function handleDelete() {
    setErrorMessage('')
    setIsLoading(true)
    setReloadVersion((version) => version + 1)
  }

  function goToPage(nextPage: number) {
    setErrorMessage('')
    setIsLoading(true)
    setPage(nextPage)
  }

  const pageCount = pageData?.meta.totalPages ?? 0
  const totalCount = pageData?.meta.totalElements ?? 0

  return (
    <AppLayout
      pageTitle="My tasks"
      pageDescription="Search, organize, and make progress on your work."
    >
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">My tasks</h1>
          <p className="mt-1 text-sm text-slate-500">
            {pageData ? `${totalCount} ${totalCount === 1 ? 'task' : 'tasks'} in your workspace` : 'Your personal task list'}
          </p>
        </div>
        <Link
          to="/tasks/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/15 transition hover:bg-indigo-700"
        >
          <Plus size={17} />
          New task
        </Link>
      </div>

      <form
        onSubmit={applyFilters}
        className="mb-5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-900/[0.02] sm:p-5"
      >
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-700">
          <SlidersHorizontal size={16} className="text-indigo-600" />
          Search and filters
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
          <div className="sm:col-span-2 xl:col-span-2">
            <label>
              <span className="mb-1.5 block text-xs font-medium text-slate-500">Title</span>
              <span className="relative block">
                <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={draftFilters.keyword}
                  onChange={(event) => updateDraft('keyword', event.target.value)}
                  placeholder="Search your tasks"
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                />
              </span>
            </label>
            <span className="mt-1 block text-xs text-slate-400">Search runs automatically after you stop typing.</span>
          </div>
          <label>
            <span className="mb-1.5 block text-xs font-medium text-slate-500">Status</span>
            <select
              value={draftFilters.status}
              onChange={(event) => updateDraft('status', event.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
            >
              <option value="">All statuses</option>
              <option value="TODO">To do</option>
              <option value="IN_PROGRESS">In progress</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </label>
          <label>
            <span className="mb-1.5 block text-xs font-medium text-slate-500">Priority</span>
            <select
              value={draftFilters.priority}
              onChange={(event) => updateDraft('priority', event.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
            >
              <option value="">All priorities</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>
          </label>
          <label>
            <span className="mb-1.5 block text-xs font-medium text-slate-500">Sort by</span>
            <select
              value={draftFilters.sortBy}
              onChange={(event) => updateDraft('sortBy', event.target.value as TaskFilters['sortBy'])}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
            >
              <option value="createdAt">Date created</option>
              <option value="deadline">Deadline</option>
            </select>
          </label>
          <label>
            <span className="mb-1.5 block text-xs font-medium text-slate-500">Direction</span>
            <select
              value={draftFilters.direction}
              onChange={(event) => updateDraft('direction', event.target.value as TaskFilters['direction'])}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
            >
              <option value="desc">Newest first</option>
              <option value="asc">Oldest first</option>
            </select>
          </label>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Search size={15} />
            Apply filters
          </button>
          <button
            type="button"
            onClick={resetFilters}
            className="rounded-xl px-4 py-2 text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800"
          >
            Clear
          </button>
        </div>
      </form>

      {errorMessage && (
        <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => {
              setErrorMessage('')
              setIsLoading(true)
              setReloadVersion((version) => version + 1)
            }}
            className="font-semibold underline underline-offset-2"
          >
            Try again
          </button>
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.02]" aria-label="Task results">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
          <p className="text-sm font-semibold text-slate-800">Task list</p>
          {isLoading ? (
            <LoaderCircle size={17} className="animate-spin text-slate-400" aria-label="Loading tasks" />
          ) : pageData ? (
            <p className="text-xs text-slate-500">
              {totalCount === 0 ? 'No results' : `Showing ${page * PAGE_SIZE + 1}–${Math.min((page + 1) * PAGE_SIZE, totalCount)} of ${totalCount}`}
            </p>
          ) : null}
        </div>

        {pageData?.tasks.length ? (
          <div className="divide-y divide-slate-100">
            {pageData.tasks.map((task) => (
              <article key={task.id} className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <div className="min-w-0">
                  <Link to={`/tasks/${task.id}`} className="block truncate text-sm font-semibold text-slate-800 hover:text-indigo-700">
                    {task.title}
                  </Link>
                  <p className="mt-1 line-clamp-2 whitespace-pre-line text-xs leading-5 text-slate-500">
                    {task.description || 'No description'}
                  </p>
                  <p className="mt-1 text-xs"><TaskDeadline deadline={task.deadline} status={task.status} /></p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <TaskStatusBadge status={task.status} />
                    <TaskPriorityBadge priority={task.priority} />
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Link
                    to={`/tasks/${task.id}`}
                    aria-label={`View ${task.title}`}
                    title="View task"
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-indigo-700"
                  >
                    <Search size={16} />
                  </Link>
                  <Link
                    to={`/tasks/${task.id}/edit`}
                    aria-label={`Edit ${task.title}`}
                    title="Edit task"
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-indigo-700"
                  >
                    <SquarePen size={16} />
                  </Link>
                  <DeleteTaskButton taskId={task.id} onDeleted={handleDelete} compact />
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="px-6 py-12 text-center">
            <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Search size={21} />
            </div>
            <h2 className="mt-4 text-sm font-semibold text-slate-800">
              {isLoading ? 'Loading your tasks' : pageData ? 'No tasks match these filters' : 'Tasks are unavailable'}
            </h2>
            <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
              {isLoading
                ? 'Your results will appear here shortly.'
                : pageData
                  ? 'Try another search or clear the filters.'
                  : 'Check your connection to the API, then try again.'}
            </p>
          </div>
        )}

        {pageData && pageCount > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 sm:px-6">
            <button
              type="button"
              onClick={() => goToPage(page - 1)}
              disabled={page === 0 || isLoading}
              className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={17} />
              Previous
            </button>
            <span className="text-xs text-slate-500">Page {page + 1} of {pageCount}</span>
            <button
              type="button"
              onClick={() => goToPage(page + 1)}
              disabled={pageData.meta.last || isLoading}
              className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight size={17} />
            </button>
          </div>
        )}
      </section>
    </AppLayout>
  )
}
