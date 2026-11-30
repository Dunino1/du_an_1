import { ArrowUpRight, Check, ClipboardCheck, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'

interface AuthShellProps {
  eyebrow: string
  title: string
  description: string
  children: ReactNode
  footer: ReactNode
}

export function AuthShell({
  eyebrow,
  title,
  description,
  children,
  footer,
}: AuthShellProps) {
  return (
    <main className="min-h-screen bg-white lg:grid lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden min-h-screen overflow-hidden bg-indigo-950 px-12 py-10 text-white lg:flex lg:flex-col xl:px-20">
        <div className="absolute -left-36 top-36 h-96 w-96 rounded-full bg-indigo-500/25 blur-3xl" />
        <div className="absolute -bottom-48 right-0 h-[34rem] w-[34rem] rounded-full bg-violet-500/20 blur-3xl" />
        <Link to="/login" className="relative flex w-fit items-center gap-3 font-semibold tracking-tight">
          <span className="grid size-10 place-items-center rounded-xl bg-white/10 ring-1 ring-white/15">
            <ClipboardCheck size={21} />
          </span>
          <span className="text-xl">Taskflow</span>
        </Link>

        <div className="relative my-auto max-w-xl pb-16">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-indigo-100">
            <Sparkles size={14} className="text-amber-300" />
            A calmer way to get things done
          </div>
          <h1 className="max-w-lg text-5xl font-semibold leading-[1.12] tracking-tight xl:text-6xl">
            Make room for work that matters.
          </h1>
          <p className="mt-6 max-w-md text-base leading-7 text-indigo-100/75">
            Keep your priorities clear, your projects moving, and your next step
            always within reach.
          </p>
          <div className="mt-10 space-y-4 text-sm text-indigo-50/90">
            {['A focused home for your daily work', 'Simple priorities, less noise', 'Your progress at a glance'].map(
              (item) => (
                <div key={item} className="flex items-center gap-3">
                  <span className="grid size-6 place-items-center rounded-full bg-emerald-400/15 text-emerald-300">
                    <Check size={14} strokeWidth={2.5} />
                  </span>
                  {item}
                </div>
              ),
            )}
          </div>
        </div>
        <div className="relative flex items-center justify-between border-t border-white/10 pt-5 text-xs text-indigo-100/50">
          <span>Plan with intention. Finish with confidence.</span>
          <ArrowUpRight size={16} />
        </div>
      </section>

      <section className="flex min-h-screen flex-col px-5 py-7 sm:px-10 lg:px-14 xl:px-24">
        <Link to="/login" className="flex w-fit items-center gap-2 font-semibold text-slate-900 lg:hidden">
          <span className="grid size-9 place-items-center rounded-xl bg-indigo-600 text-white">
            <ClipboardCheck size={19} />
          </span>
          Taskflow
        </Link>
        <div className="mx-auto my-auto w-full max-w-[420px] py-10">
          <p className="text-sm font-semibold text-indigo-600">{eyebrow}</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">{title}</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-7 border-t border-slate-100 pt-6 text-center text-sm text-slate-500">
            {footer}
          </div>
          <p className="mt-8 text-center text-xs text-slate-400">
            By continuing, you agree to use Taskflow responsibly and keep your account secure.
          </p>
        </div>
      </section>
    </main>
  )
}
