import {
  ArrowUpRight,
  ClipboardCheck,
  LayoutDashboard,
  LogOut,
  ListTodo,
  UserRound,
} from 'lucide-react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useState, type ReactNode } from 'react'
import { useAuth } from '../auth/useAuth'

interface AppLayoutProps {
  children: ReactNode
  pageTitle: string
  pageDescription: string
}

export function AppLayout({ children, pageTitle, pageDescription }: AppLayoutProps) {
  const { session, logout } = useAuth()
  const navigate = useNavigate()
  const [logoutError, setLogoutError] = useState('')
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  async function handleLogout() {
    setLogoutError('')
    setIsLoggingOut(true)
    try {
      await logout()
      navigate('/login', { replace: true })
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : 'Unable to log out right now.')
    } finally {
      setIsLoggingOut(false)
    }
  }

  const links = [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/tasks', label: 'My tasks', icon: ListTodo },
    { to: '/profile', label: 'My profile', icon: UserRound },
  ]

  return (
    <div className="min-h-screen bg-[#f7f8fc] md:flex">
      <aside className="hidden w-[248px] shrink-0 flex-col border-r border-slate-200/80 bg-white px-5 py-6 md:flex">
        <Link to="/dashboard" className="flex items-center gap-3 px-2 font-semibold tracking-tight text-slate-900">
          <span className="grid size-10 place-items-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/20">
            <ClipboardCheck size={20} />
          </span>
          <span className="text-lg">Taskflow</span>
        </Link>
        <p className="mb-3 mt-10 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
          Workspace
        </p>
        <nav className="space-y-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto rounded-2xl bg-indigo-950 p-4 text-white">
          <div className="mb-3 grid size-9 place-items-center rounded-xl bg-white/10 text-indigo-200">
            <ArrowUpRight size={18} />
          </div>
          <p className="text-sm font-semibold">One step at a time</p>
          <p className="mt-1 text-xs leading-5 text-indigo-100/65">
            Small, focused actions add up to meaningful progress.
          </p>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="border-b border-slate-200/80 bg-white px-5 py-4 sm:px-8 md:px-10">
          <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4">
            <div className="flex items-center gap-3 md:hidden">
              <Link to="/dashboard" className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-xl bg-indigo-600 text-white">
                  <ClipboardCheck size={18} />
                </span>
                <span className="font-semibold text-slate-900">Taskflow</span>
              </Link>
            </div>
            <div className="hidden md:block">
              <p className="text-sm font-semibold text-slate-800">{pageTitle}</p>
              <p className="mt-0.5 text-xs text-slate-500">{pageDescription}</p>
            </div>
            <div className="ml-auto flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-medium text-slate-800">{session?.user.displayName}</p>
                <p className="text-xs text-slate-500">{session?.user.email}</p>
              </div>
              <div className="grid size-10 shrink-0 place-items-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
                {session?.user.displayName.slice(0, 1).toUpperCase()}
              </div>
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                aria-label="Log out"
                title="Log out"
                className="grid size-10 shrink-0 place-items-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50"
              >
                <LogOut size={18} />
              </button>
            </div>
          </div>
          {logoutError && (
            <p role="alert" className="mx-auto mt-3 max-w-[1400px] text-sm text-rose-600">
              {logoutError}
            </p>
          )}
          <nav className="mx-auto mt-4 flex max-w-[1400px] gap-2 md:hidden">
            {links.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium ${
                    isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:bg-slate-50'
                  }`
                }
              >
                <Icon size={15} />
                {label}
              </NavLink>
            ))}
          </nav>
        </header>

        <div className="mx-auto max-w-[1400px] px-5 py-7 sm:px-8 sm:py-9 md:px-10">
          <div className="mb-7 md:hidden">
            <h1 className="text-xl font-semibold text-slate-900">{pageTitle}</h1>
            <p className="mt-1 text-sm text-slate-500">{pageDescription}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}
