import { Link } from 'react-router-dom'
import PageShell, { PlaceholderCard } from '../components/PageShell'
import { MONTHS_2027, WEEKS_2027 } from '../data/calendar2027'

const WEEKDAY_INITIALS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

export default function YearPage() {
  return (
    <PageShell
      eyebrow="Section 02 · Overview"
      title="Year at a glance"
      subtitle="Twelve mini calendars for 2027. Click any week number or date to jump directly to its weekly (#/week/:n) or daily (#/day/YYYY-MM-DD) page."
      badge="2027 · 365 days"
      accent="bg-butter/70"
    >
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {MONTHS_2027.map((month) => (
          <div
            key={month.slug}
            className="rounded-3xl border border-oat/80 bg-paper p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)]"
          >
            <div className="mb-3 flex items-baseline justify-between">
              <Link
                to={`/planner/month/${month.slug}/calendar`}
                className="font-serif text-2xl text-ink transition hover:text-sage-deep"
              >
                {month.name}
              </Link>
              <span className="text-[11px] uppercase tracking-[0.12em] text-ink-muted">
                {month.daysCount} days
              </span>
            </div>

            <div className="grid grid-cols-8 gap-1 text-center text-[10px] font-medium text-ink-muted">
              <span className="py-1">Wk</span>
              {WEEKDAY_INITIALS.map((d, idx) => (
                <span key={idx} className="py-1">
                  {d}
                </span>
              ))}
            </div>

            <div className="mt-1 space-y-1">
              {month.weeks.map((week) => (
                <div key={`${month.slug}-${week.weekNumber}`} className="grid grid-cols-8 gap-1 text-center">
                  <Link
                    to={`/planner/week/${week.weekNumber}`}
                    title={`Open Week ${week.weekNumber}`}
                    className="rounded-lg bg-sand/70 py-1 text-[10px] font-medium text-ink-soft transition hover:bg-sage"
                  >
                    W{week.weekNumber}
                  </Link>
                  {week.cells.map((cell) => {
                    if (!cell.inCurrentMonth) {
                      return (
                        <span key={cell.date} className="py-1 text-[11px] text-ink-muted/35">
                          {cell.day}
                        </span>
                      )
                    }
                    return (
                      <Link
                        key={cell.date}
                        to={`/planner/day/${cell.date}`}
                        className="rounded-lg py-1 text-[11px] text-ink transition hover:bg-blush/80"
                      >
                        {cell.day}
                      </Link>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <PlaceholderCard
        title="Jump to any week (53 weeks)"
        description="All 53 weeks of 2027 (Monday–Sunday) generated automatically from calendar data."
        note="Today highlight and mini event previews can be added later."
      >
        <div className="flex flex-wrap gap-1.5">
          {WEEKS_2027.map((week) => (
            <Link
              key={week.weekNumber}
              to={`/planner/week/${week.weekNumber}`}
              className="rounded-full border border-oat/80 bg-cream px-3 py-1 text-[11px] text-ink-soft transition hover:bg-mist/70 hover:text-ink"
              title={`${week.startDate} – ${week.endDate}`}
            >
              W{week.weekNumber}
            </Link>
          ))}
        </div>
      </PlaceholderCard>
    </PageShell>
  )
}
