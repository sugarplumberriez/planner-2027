import { useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { DASHBOARD_MODULES } from '../config/modules'

function ModuleIcon({ name, className = 'h-4 w-4' }) {
  const props = {
    className,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.6',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  }

  switch (name) {
    case 'grid':
      return (
        <svg {...props}>
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      )
    case 'calendar':
      return (
        <svg {...props}>
          <rect x="3" y="4" width="18" height="17" rx="2.5" />
          <path d="M8 2v4M16 2v4M3 10h18" />
        </svg>
      )
    case 'spark':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <path d="M8.5 12.5l2.3 2.3L15.8 9.5" />
        </svg>
      )
    case 'columns':
      return (
        <svg {...props}>
          <rect x="3" y="4" width="5" height="16" rx="1.5" />
          <rect x="9.5" y="4" width="5" height="11" rx="1.5" />
          <rect x="16" y="4" width="5" height="14" rx="1.5" />
        </svg>
      )
    case 'book':
      return (
        <svg {...props}>
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21V5.5z" />
          <path d="M6.5 19H20v2H6.5a2.5 2.5 0 0 1 0-5" />
        </svg>
      )
    case 'wallet':
      return (
        <svg {...props}>
          <rect x="3" y="6" width="18" height="13" rx="2.5" />
          <path d="M16 12.5h2M3 10h18" />
        </svg>
      )
    default:
      return null
  }
}

export default function DashboardLayout() {
  const { pathname } = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const isActiveModule = (mod) => {
    if (mod.id === 'overview') return pathname === '/'
    if (mod.matchPrefix) return pathname.startsWith(mod.matchPrefix)
    return pathname === mod.path
  }

  return (
    <div className="flex min-h-screen flex-col bg-cream text-ink lg:flex-row">
      {/* Mobile top bar */}
      <div className="sticky top-0 z-50 flex items-center justify-between border-b border-oat/80 bg-paper/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <Link to="/" className="font-serif text-xl font-medium tracking-wide text-ink">
          Life Dashboard
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen((prev) => !prev)}
          aria-label="Toggle modules sidebar"
          className="rounded-full border border-oat bg-cream px-3 py-1.5 text-xs font-medium text-ink-soft transition hover:bg-sand hover:text-ink"
        >
          {sidebarOpen ? 'Close' : 'Modules'}
        </button>
      </div>

      {/* Backdrop for mobile drawer */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar overlay"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-ink/20 backdrop-blur-[1px] lg:hidden"
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 shrink-0 flex-col border-r border-oat/80 bg-paper px-4 py-6 transition-transform duration-200 lg:sticky lg:top-0 lg:z-40 lg:h-screen lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0 shadow-lg' : '-translate-x-full'
        }`}
      >
        <div className="px-2 pb-6">
          <Link
            to="/"
            onClick={() => setSidebarOpen(false)}
            className="block font-serif text-2xl font-medium tracking-wide text-ink transition hover:text-sage-deep"
          >
            Life Dashboard
          </Link>
          <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-ink-muted">
            Personal workspace
          </p>
        </div>

        <nav aria-label="Dashboard modules" className="flex-1 space-y-1 overflow-y-auto">
          <p className="px-2 pb-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-ink-muted">
            Workspace
          </p>
          {DASHBOARD_MODULES.filter((m) => m.status === 'active').map((mod) => {
            const active = isActiveModule(mod)
            return (
              <Link
                key={mod.id}
                to={mod.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-2.5 rounded-2xl px-3 py-2.5 text-sm transition ${
                  active
                    ? 'bg-sage/85 font-medium text-ink shadow-[0_1px_2px_rgba(62,55,49,0.05)]'
                    : 'text-ink-soft hover:bg-sand/70 hover:text-ink'
                }`}
              >
                <ModuleIcon name={mod.icon} className="h-4 w-4 shrink-0" />
                <span className="truncate">{mod.name}</span>
              </Link>
            )
          })}

          {DASHBOARD_MODULES.some((m) => m.status === 'coming-soon') && (
            <>
              <p className="px-2 pt-5 pb-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-ink-muted">
                More modules
              </p>
              {DASHBOARD_MODULES.filter((m) => m.status === 'coming-soon').map((mod) => {
                const active = isActiveModule(mod)
                return (
                  <Link
                    key={mod.id}
                    to={mod.path}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center justify-between gap-2 rounded-2xl px-3 py-2.5 text-[13px] transition ${
                      active
                        ? 'bg-sand font-medium text-ink'
                        : 'text-ink-muted hover:bg-sand/50 hover:text-ink-soft'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <ModuleIcon name={mod.icon} className="h-4 w-4 shrink-0 opacity-75" />
                      <span className="whitespace-nowrap">{mod.name}</span>
                    </span>
                    <span className="shrink-0 rounded-full border border-oat/80 bg-cream px-2 py-0.5 text-[9px] font-medium tracking-wide text-ink-muted whitespace-nowrap">
                      Coming soon
                    </span>
                  </Link>
                )
              })}
            </>
          )}
        </nav>

        <div className="mt-6 rounded-2xl border border-oat/70 bg-cream/80 p-3.5 text-[11px] leading-relaxed text-ink-muted">
          <p className="font-medium text-ink-soft">Local-first workspace</p>
          <p className="mt-0.5">
            Planner stores data locally with prefix{' '}
            <code className="rounded bg-sand px-1 py-0.5 text-[10px] text-ink">
              dashboard-planner-
            </code>
          </p>
        </div>
      </aside>

      {/* Right Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <Outlet />
      </div>
    </div>
  )
}
