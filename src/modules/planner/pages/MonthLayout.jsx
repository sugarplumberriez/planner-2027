import { Link, NavLink, Outlet, useLocation, useParams } from 'react-router-dom'
import { MONTHS_2027, MONTHS_BY_SLUG, MONTH_SUBTABS } from '../data/calendar2027'
import NotFoundPage from './NotFoundPage'

export default function MonthLayout() {
  const { month: monthSlug } = useParams()
  const { pathname } = useLocation()
  const month = MONTHS_BY_SLUG.get(monthSlug?.toLowerCase())

  if (!month) {
    return <NotFoundPage message={`Month "${monthSlug}" was not found.`} />
  }

  const prevMonth = month.index > 0 ? MONTHS_2027[month.index - 1] : null
  const nextMonth = month.index < 11 ? MONTHS_2027[month.index + 1] : null
  const tabMatch = pathname.match(/^\/planner\/month\/[a-z]{3}\/([a-z]+)/)
  const activeTab =
    tabMatch && MONTH_SUBTABS.some((t) => t.slug === tabMatch[1]) ? tabMatch[1] : 'calendar'

  return (
    <section className="space-y-8">
      <header className="space-y-5 border-b border-oat/70 pb-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1.5">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-muted">
              Month {String(month.index + 1).padStart(2, '0')} of 12 · 2027
            </p>
            <div className="flex flex-wrap items-baseline gap-3">
              <h1 className="font-serif text-4xl font-normal tracking-tight text-ink sm:text-5xl">
                {month.name}
              </h1>
              <span className="font-serif text-xl italic text-ink-muted">
                “{month.intention}”
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            {prevMonth && (
              <Link
                to={`/planner/month/${prevMonth.slug}/${activeTab}`}
                className="rounded-full border border-oat bg-paper px-3.5 py-1.5 text-ink-soft transition hover:bg-sand hover:text-ink"
              >
                ← {prevMonth.short}
              </Link>
            )}
            <Link
              to="/planner/year"
              className="rounded-full border border-oat bg-paper px-3.5 py-1.5 text-ink-soft transition hover:bg-sand hover:text-ink"
            >
              Year
            </Link>
            {nextMonth && (
              <Link
                to={`/planner/month/${nextMonth.slug}/${activeTab}`}
                className="rounded-full border border-oat bg-paper px-3.5 py-1.5 text-ink-soft transition hover:bg-sand hover:text-ink"
              >
                {nextMonth.short} →
              </Link>
            )}
          </div>
        </div>

        {/* 5 sub-tabs */}
        <nav
          aria-label={`${month.name} sub-tabs`}
          className="no-scrollbar flex items-center gap-2 overflow-x-auto"
        >
          {MONTH_SUBTABS.map((tab) => (
            <NavLink
              key={tab.slug}
              to={`/planner/month/${month.slug}/${tab.slug}`}
              className={({ isActive }) =>
                `shrink-0 rounded-full px-4 py-2 text-xs font-medium tracking-wide transition ${
                  isActive
                    ? 'bg-ink text-paper shadow-xs'
                    : 'border border-oat/80 bg-paper text-ink-soft hover:bg-sand/70 hover:text-ink'
                }`
              }
            >
              {tab.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <Outlet context={{ month }} />
    </section>
  )
}
