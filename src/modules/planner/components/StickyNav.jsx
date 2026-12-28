import { Link, NavLink, useLocation } from 'react-router-dom'
import { MAIN_NAV_ITEMS } from '../data/navigation'
import { MONTHS_2027 } from '../data/calendar2027'

export default function StickyNav() {
  const { pathname } = useLocation()

  const isStartActive =
    pathname === '/planner' || pathname === '/planner/' || pathname === '/planner/start'
  const activeMonthMatch = pathname.match(/^\/planner\/month\/([a-z]{3})/)
  const activeMonthSlug = activeMonthMatch ? activeMonthMatch[1] : null

  return (
    <header className="sticky top-0 z-30 border-b border-oat/80 bg-paper/90 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Primary navigation row */}
        <div className="flex items-center gap-4 py-3">
          <Link
            to="/planner/start"
            className="shrink-0 font-serif text-xl font-medium tracking-wide text-ink transition hover:text-sage-deep"
          >
            2027 Planner
          </Link>

          <nav
            aria-label="Primary sections"
            className="no-scrollbar flex min-w-0 flex-1 items-center justify-start gap-0.5 overflow-x-auto xl:justify-end xl:gap-1"
          >
            {MAIN_NAV_ITEMS.map((item) => {
              const active = item.to === '/planner/start' ? isStartActive : pathname.startsWith(item.to)
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={`shrink-0 rounded-full px-2 py-1.5 text-xs font-medium tracking-wide transition xl:px-2.5 xl:text-[12.5px] ${
                    active
                      ? 'bg-sage text-ink shadow-[0_1px_2px_rgba(62,55,49,0.06)]'
                      : 'text-ink-soft hover:bg-sand/80 hover:text-ink'
                  }`}
                >
                  {item.label}
                </NavLink>
              )
            })}
          </nav>
        </div>

        {/* 12-month shortcut row */}
        <div className="border-t border-oat/60 py-2">
          <nav
            aria-label="Month shortcuts"
            className="no-scrollbar flex items-center gap-1.5 overflow-x-auto sm:justify-between"
          >
            {MONTHS_2027.map((month) => {
              const isActive = activeMonthSlug === month.slug
              return (
                <Link
                  key={month.slug}
                  to={`/planner/month/${month.slug}/calendar`}
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium tracking-[0.12em] transition sm:flex-1 sm:text-center ${
                    isActive
                      ? 'bg-blush text-ink'
                      : 'text-ink-muted hover:bg-sand/70 hover:text-ink'
                  }`}
                >
                  {month.short}
                </Link>
              )
            })}
          </nav>
        </div>
      </div>
    </header>
  )
}
