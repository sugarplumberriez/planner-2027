import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import PageShell from '../components/PageShell'
import {
  WEEKS_2027,
  formatDisplayDate,
  getNextWeek,
  getPrevWeek,
  getWeekData,
} from '../data/calendar2027.ts'
import { readStorage } from '../utils/storage'
import NotFoundPage from './NotFoundPage'

function readDaySummary(dateISO) {
  const data = readStorage(`day-${dateISO}`, null)
  if (!data || typeof data !== 'object') {
    return { done: 0, total: 0, water: 0 }
  }
  const todos = Array.isArray(data.todos) ? data.todos : []
  const done = todos.filter((t) => t && t.done).length
  const total = todos.length
  const water = typeof data.water === 'number' ? data.water : 0
  return { done, total, water }
}

function WeekContent({ week }) {
  const [, setRefreshTick] = useState(0)

  useEffect(() => {
    const refresh = () => setRefreshTick((n) => n + 1)
    window.addEventListener('storage', refresh)
    window.addEventListener('focus', refresh)
    return () => {
      window.removeEventListener('storage', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [])

  const prevWeek = getPrevWeek(week.weekNumber)
  const nextWeek = getNextWeek(week.weekNumber)

  const startLabel = formatDisplayDate(week.startDate)
  const endLabel = formatDisplayDate(week.endDate)

  const summaries = week.days.map((d) => ({
    date: d.date,
    ...(d.inYear2027 ? readDaySummary(d.date) : { done: 0, total: 0, water: 0 }),
  }))
  const summaryByDate = new Map(summaries.map((s) => [s.date, s]))

  const weekDone = summaries.reduce((sum, s) => sum + s.done, 0)
  const weekTotal = summaries.reduce((sum, s) => sum + s.total, 0)
  const weekPct = weekTotal === 0 ? 0 : Math.round((weekDone / weekTotal) * 100)

  return (
    <PageShell
      eyebrow={`Weekly view · Monday – Sunday · ${week.primaryMonthName} 2027`}
      title={`Week ${week.weekNumber} · ${startLabel} - ${endLabel}`}
      subtitle="Select any day card to open its Daily Page. Each card pulls its live to-do summary directly from localStorage."
      badge={`${weekDone}/${weekTotal} done`}
      accent="bg-mist/80"
      headerRight={
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {prevWeek ? (
            <Link
              to={`/planner/week/${prevWeek.weekNumber}`}
              className="rounded-full border border-oat bg-paper px-3.5 py-1.5 text-ink-soft transition hover:bg-sand hover:text-ink"
            >
              ◀ Prev Week
            </Link>
          ) : (
            <span className="cursor-not-allowed rounded-full border border-oat/60 bg-cream px-3.5 py-1.5 text-ink-muted/60">
              ◀ Prev Week
            </span>
          )}
          <Link
            to={`/planner/month/${week.primaryMonthSlug}/calendar`}
            className="rounded-full border border-oat bg-sage/45 px-3.5 py-1.5 font-medium text-ink transition hover:bg-sage/80"
          >
            {week.primaryMonthName}
          </Link>
          <Link
            to="/planner/year"
            className="rounded-full border border-oat bg-paper px-3.5 py-1.5 text-ink-soft transition hover:bg-sand hover:text-ink"
          >
            Year
          </Link>
          {nextWeek ? (
            <Link
              to={`/planner/week/${nextWeek.weekNumber}`}
              className="rounded-full border border-oat bg-paper px-3.5 py-1.5 text-ink-soft transition hover:bg-sand hover:text-ink"
            >
              Next Week ▶
            </Link>
          ) : (
            <span className="cursor-not-allowed rounded-full border border-oat/60 bg-cream px-3.5 py-1.5 text-ink-muted/60">
              Next Week ▶
            </span>
          )}
        </div>
      }
    >
      {/* 7-day Monday–Sunday grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-7">
        {week.days.map((d) => {
          if (!d.inYear2027) {
            return (
              <div
                key={d.date}
                className="flex min-h-48 flex-col justify-between rounded-3xl border border-dashed border-oat/80 bg-cream/55 p-4 text-ink-muted"
              >
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.12em]">
                    {d.dayName}
                  </p>
                  <p className="mt-1.5 font-serif text-3xl text-ink-muted/80">{d.dayOfMonth}</p>
                  <p className="text-xs text-ink-muted/75">
                    {d.monthName.slice(0, 3)} {d.year}
                  </p>
                </div>
                <p className="rounded-full bg-sand/60 px-2.5 py-1 text-center text-[10px] italic text-ink-muted">
                  Outside 2027
                </p>
              </div>
            )
          }

          const summary = summaryByDate.get(d.date) ?? { done: 0, total: 0, water: 0 }
          const hasTodos = summary.total > 0
          const dayPct = hasTodos ? Math.round((summary.done / summary.total) * 100) : 0
          const isWeekend = d.isoWeekday >= 6

          return (
            <Link
              key={d.date}
              to={`/planner/day/${d.date}`}
              data-day-card={d.date}
              className={`group flex min-h-48 flex-col justify-between rounded-3xl border border-oat/80 p-4 shadow-[0_2px_16px_rgba(62,55,49,0.03)] transition hover:-translate-y-0.5 hover:border-taupe/70 hover:bg-blush/25 ${
                isWeekend ? 'bg-blush/15' : 'bg-paper'
              }`}
            >
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-muted">
                  {d.dayName}
                </p>
                <p className="mt-1.5 font-serif text-4xl text-ink group-hover:text-sage-deep">
                  {d.dayOfMonth}
                </p>
                <p className="text-xs text-ink-soft">
                  {d.monthName.slice(0, 3)} {d.year}
                </p>
              </div>

              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span
                    className={`font-medium ${
                      hasTodos && summary.done === summary.total
                        ? 'text-sage-deep'
                        : 'text-ink-soft'
                    }`}
                  >
                    {hasTodos ? `${summary.done}/${summary.total} done` : '0/0'}
                  </span>
                  {summary.water > 0 && (
                    <span className="text-[10px] text-[#5c7c93]">{summary.water}/8💧</span>
                  )}
                </div>

                {hasTodos && (
                  <div className="h-1.5 overflow-hidden rounded-full bg-sand">
                    <div
                      className="h-full rounded-full bg-sage-deep/75 transition-all duration-300"
                      style={{ width: `${dayPct}%` }}
                    />
                  </div>
                )}

                <p className="pt-0.5 text-[11px] text-ink-muted transition group-hover:text-ink">
                  Open day →
                </p>
              </div>
            </Link>
          )
        })}
      </div>

      {/* Gentle weekly progress summary */}
      <div className="rounded-3xl border border-oat/80 bg-sage/25 p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)] sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-2xl font-normal text-ink">Weekly progress</h2>
            <p className="text-xs text-ink-soft">
              Combined to-do completion across all 2027 days in Week {week.weekNumber}.
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-paper px-3.5 py-1.5 text-xs font-medium text-ink">
            {weekTotal > 0 ? `${weekDone} / ${weekTotal} tasks done (${weekPct}%)` : '0 / 0 tasks'}
          </span>
        </div>
        <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-paper/80">
          <div
            className="h-full rounded-full bg-sage-deep/75 transition-all duration-300"
            style={{ width: `${weekPct}%` }}
          />
        </div>
      </div>
    </PageShell>
  )
}

export default function WeekPage() {
  const { week: weekParam } = useParams()
  const week = getWeekData(weekParam)

  if (!week) {
    return (
      <NotFoundPage
        message={`Week "${weekParam}" was not found. Available range is 1–${WEEKS_2027.length}.`}
      />
    )
  }

  return <WeekContent key={week.weekNumber} week={week} />
}
