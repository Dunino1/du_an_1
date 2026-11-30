import { CalendarDays, Mail, ShieldCheck, UserRound } from 'lucide-react'
import { AppLayout } from '../components/AppLayout'
import { useAuth } from '../auth/useAuth'
import { formatTaskDate } from '../utils/taskFormatters'

export function ProfilePage() {
  const { session } = useAuth()
  const expiresAt = session ? formatTaskDate(session.expiresAt, true) : 'Not available'

  return (
    <AppLayout
      pageTitle="My profile"
      pageDescription="Your account details and active session."
    >
      <section className="max-w-3xl overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.02]">
        <div className="bg-gradient-to-r from-indigo-700 to-violet-700 px-6 py-8 text-white sm:px-8">
          <div className="grid size-16 place-items-center rounded-2xl bg-white/15 text-2xl font-semibold ring-1 ring-white/20">
            {session?.user.displayName.slice(0, 1).toUpperCase()}
          </div>
          <h1 className="mt-5 text-xl font-semibold">{session?.user.displayName}</h1>
          <p className="mt-1 text-sm text-indigo-100/75">Taskflow member</p>
        </div>
        <div className="divide-y divide-slate-100 px-6 sm:px-8">
          <div className="flex items-center gap-4 py-5">
            <span className="grid size-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600"><Mail size={18} /></span>
            <div>
              <p className="text-xs font-medium text-slate-400">Email address</p>
              <p className="mt-1 text-sm font-medium text-slate-800">{session?.user.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 py-5">
            <span className="grid size-10 place-items-center rounded-xl bg-violet-50 text-violet-600"><UserRound size={18} /></span>
            <div>
              <p className="text-xs font-medium text-slate-400">Account role</p>
              <p className="mt-1 text-sm font-medium text-slate-800">{session?.user.roles.join(', ')}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 py-5">
            <span className="grid size-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600"><ShieldCheck size={18} /></span>
            <div>
              <p className="text-xs font-medium text-slate-400">Authentication</p>
              <p className="mt-1 text-sm font-medium text-slate-800">JWT access token</p>
            </div>
          </div>
          <div className="flex items-center gap-4 py-5">
            <span className="grid size-10 place-items-center rounded-xl bg-amber-50 text-amber-600"><CalendarDays size={18} /></span>
            <div>
              <p className="text-xs font-medium text-slate-400">Current session expires</p>
              <p className="mt-1 text-sm font-medium text-slate-800">
                {expiresAt}
              </p>
            </div>
          </div>
        </div>
      </section>
      <p className="mt-4 max-w-3xl text-xs leading-5 text-slate-400">
        The access token is kept in this browser session and removed when you sign out or the session expires.
      </p>
    </AppLayout>
  )
}
