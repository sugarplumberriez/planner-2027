import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { COMING_SOON_MODULES } from '../config/modules'
import { formatCurrency, getPlannerOverviewSummary } from '../modules/planner/utils/summary'

function SummaryCard({ to, eyebrow, badge, badgeTone = 'bg-sand/75', tone = 'bg-paper', testId, children }) {
  return (
    <Link
      to={to}
      data-testid={testId}
      className={`group flex flex-col justify-between rounded-3xl border border-oat/80 p-6 shadow-[0_2px_16px_rgba(62,55,49,0.03)] transition hover:-translate-y-0.5 hover:border-taupe/70 ${tone}`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-ink-muted">
          {eyebrow}
        </p>
        {badge && (
          <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-medium text-ink-soft ${badgeTone}`}>
            {badge}
          </span>
        )}
      </div>
      <div className="mt-4 flex flex-1 flex-col justify-between">{children}</div>
    </Link>
  )
}

export default function OverviewPage() {
  const { key: locationKey } = useLocation()
  const [summary, setSummary] = useState(() => getPlannerOverviewSummary())

  // Re-fetch live localStorage data on every visit, focus, and cross-tab storage update
  useEffect(() => {
    const refresh = () => setSummary(getPlannerOverviewSummary())
    refresh()
    window.addEventListener('storage', refresh)
    window.addEventListener('focus', refresh)
    return () => {
      window.removeEventListener('storage', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [locationKey])

  const {
    dateContext,
    weeklyTodo,
    monthGoals,
    habitStreak,
    monthBudget,
    wordOfYear,
    bucketList,
  } = summary

  const isBudgetNegative = monthBudget.hasAnyData && monthBudget.leftOver < 0
  const isBefore2027 = dateContext.status === 'before-2027'

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-8 sm:py-12">
      <section className="space-y-9">
        {/* Header */}
        <header className="flex flex-col gap-5 border-b border-oat/70 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-muted">
              {dateContext.formattedDate}
            </p>
            <h1 className="font-serif text-4xl font-normal tracking-tight text-ink sm:text-5xl">
              Welcome back
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-sm text-ink-soft">
              <span
                data-testid="countdown-line"
                className="inline-flex items-center gap-2 rounded-full bg-sage/45 px-3.5 py-1 text-xs font-medium text-ink"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-sage-deep" aria-hidden="true" />
                {dateContext.countdownText}
              </span>
              <span className="text-xs text-ink-muted">
                Live summary from your local Planner 2027 data
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to={dateContext.todayRoute}
              data-testid="quick-open-today"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-sage px-5 py-2.5 text-xs font-medium text-ink shadow-[0_1px_2px_rgba(62,55,49,0.06)] transition hover:bg-sage/80"
            >
              {dateContext.todayLinkLabel} →
            </Link>
            <Link
              to="/planner/start"
              className="inline-flex shrink-0 items-center rounded-full border border-oat bg-paper px-4 py-2.5 text-xs font-medium text-ink-soft transition hover:bg-sand hover:text-ink"
            >
              Open Planner
            </Link>
          </div>
        </header>

        {/* 6 Live Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* 1. This week */}
          <SummaryCard
            to={weeklyTodo.route}
            eyebrow="This week"
            badge={`Week ${weeklyTodo.weekNumber}`}
            badgeTone="bg-mist/85"
            testId="card-this-week"
          >
            <div>
              {weeklyTodo.hasAnyData ? (
                <>
                  <p className="font-serif text-4xl tabular-nums text-ink">
                    {weeklyTodo.done}{' '}
                    <span className="text-2xl text-ink-muted">/ {weeklyTodo.total}</span>
                  </p>
                  <p className="mt-1 text-xs text-ink-soft">
                    Daily tasks completed ({weeklyTodo.pct}%)
                  </p>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-sand">
                    <div
                      className="h-full rounded-full bg-sage-deep/75 transition-all duration-300"
                      style={{ width: `${weeklyTodo.pct}%` }}
                    />
                  </div>
                </>
              ) : (
                <>
                  <p className="font-serif text-3xl text-ink-muted">No tasks yet</p>
                  <p className="mt-1.5 text-xs text-ink-soft">
                    No data for Week {weeklyTodo.weekNumber} yet. Add tasks on any daily page.
                  </p>
                </>
              )}
            </div>
            <p className="mt-5 text-xs font-medium text-sage-deep group-hover:underline">
              Open Week {weeklyTodo.weekNumber} →
            </p>
          </SummaryCard>

          {/* 2. This month's goals */}
          <SummaryCard
            to={monthGoals.route}
            eyebrow="This month's goals"
            badge={isBefore2027 ? `${monthGoals.monthName} · upcoming` : monthGoals.monthName}
            badgeTone="bg-butter/85"
            testId="card-month-goals"
          >
            <div>
              {monthGoals.hasAnyData ? (
                <>
                  <p className="font-serif text-4xl tabular-nums text-ink">
                    {monthGoals.withActionSteps}{' '}
                    <span className="text-2xl text-ink-muted">/ {monthGoals.total}</span>
                  </p>
                  <p className="mt-1 text-xs text-ink-soft">
                    Goals with action steps · {monthGoals.achieved} achieved
                  </p>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-sand">
                    <div
                      className="h-full rounded-full bg-[#c49245]/75 transition-all duration-300"
                      style={{ width: `${monthGoals.pct}%` }}
                    />
                  </div>
                </>
              ) : (
                <>
                  <p className="font-serif text-3xl text-ink-muted">0 / 3</p>
                  <p className="mt-1.5 text-xs text-ink-soft">
                    No goals planned for {monthGoals.monthName} yet.
                  </p>
                </>
              )}
            </div>
            <p className="mt-5 text-xs font-medium text-sage-deep group-hover:underline">
              Open {monthGoals.monthName} Goals →
            </p>
          </SummaryCard>

          {/* 3. Habit streak */}
          <SummaryCard
            to={habitStreak.route}
            eyebrow="Habit streak"
            badge={habitStreak.isPreview ? '2027 preview' : 'Annual'}
            badgeTone="bg-sage/85"
            testId="card-habit-streak"
          >
            <div>
              {habitStreak.hasAnyData ? (
                <>
                  <p className="font-serif text-4xl tabular-nums text-sage-deep">
                    {habitStreak.streak}{' '}
                    <span className="text-xl font-normal text-ink-soft">
                      {habitStreak.streak === 1 ? 'day' : 'days'}
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-ink-soft">
                    {habitStreak.habitName ? `“${habitStreak.habitName}” · ` : ''}
                    {habitStreak.totalLogged} / {habitStreak.totalDays} days logged
                  </p>
                  {habitStreak.isPreview && (
                    <p className="mt-1 text-[11px] italic text-ink-muted">
                      Latest consecutive streak logged for 2027
                    </p>
                  )}
                </>
              ) : (
                <>
                  <p className="font-serif text-3xl text-ink-muted">0 days</p>
                  <p className="mt-1.5 text-xs text-ink-soft">
                    No annual habit tracked yet. Pick one gentle daily habit for 2027.
                  </p>
                </>
              )}
            </div>
            <p className="mt-5 text-xs font-medium text-sage-deep group-hover:underline">
              Open Annual habit →
            </p>
          </SummaryCard>

          {/* 4. This month's budget */}
          <SummaryCard
            to={monthBudget.route}
            eyebrow="This month's budget"
            badge={isBefore2027 ? `${monthBudget.monthName} · upcoming` : monthBudget.monthName}
            badgeTone={isBudgetNegative ? 'bg-blush/85' : 'bg-sage/75'}
            tone={isBudgetNegative ? 'bg-blush/20' : 'bg-paper'}
            testId="card-month-budget"
          >
            <div>
              {monthBudget.hasAnyData ? (
                <>
                  <p
                    className={`font-serif text-4xl tabular-nums ${
                      isBudgetNegative ? 'text-blush-deep' : 'text-sage-deep'
                    }`}
                  >
                    {formatCurrency(monthBudget.leftOver)}
                  </p>
                  <p className="mt-1 text-xs text-ink-soft">
                    {isBudgetNegative ? 'Over monthly income' : 'Left over'} · Income{' '}
                    {formatCurrency(monthBudget.incomeActual)}
                  </p>
                </>
              ) : (
                <>
                  <p className="font-serif text-3xl text-ink-muted">No budget yet</p>
                  <p className="mt-1.5 text-xs text-ink-soft">
                    Add income, bills, or spending in {monthBudget.monthName} to see your balance.
                  </p>
                </>
              )}
            </div>
            <p className="mt-5 text-xs font-medium text-sage-deep group-hover:underline">
              Open {monthBudget.monthName} Budget →
            </p>
          </SummaryCard>

          {/* 5. Word of the Year */}
          <SummaryCard
            to={wordOfYear.route}
            eyebrow="Word of the Year"
            badge="2027"
            badgeTone="bg-lavender/85"
            tone="bg-butter/25"
            testId="card-word-of-year"
          >
            <div>
              {wordOfYear.hasWord ? (
                <>
                  <p className="font-serif text-4xl italic text-ink">“{wordOfYear.word}”</p>
                  <p className="mt-1.5 text-xs text-ink-soft">
                    Your guiding intention for 2027
                  </p>
                </>
              ) : (
                <>
                  <p className="font-serif text-3xl italic text-ink-muted">Not set yet</p>
                  <p className="mt-1.5 text-xs text-ink-soft">
                    Choose a single word or phrase to anchor your year.
                  </p>
                </>
              )}
            </div>
            <p className="mt-5 text-xs font-medium text-sage-deep group-hover:underline">
              Open Annual goals →
            </p>
          </SummaryCard>

          {/* 6. Bucket list progress */}
          <SummaryCard
            to={bucketList.route}
            eyebrow="Bucket list progress"
            badge={`${bucketList.pct}%`}
            badgeTone="bg-blush/75"
            testId="card-bucket-list"
          >
            <div>
              <p className="font-serif text-4xl tabular-nums text-ink">
                {bucketList.completed}{' '}
                <span className="text-2xl text-ink-muted">of {bucketList.total}</span>
              </p>
              <p className="mt-1 text-xs text-ink-soft">
                {bucketList.hasAnyData
                  ? `${bucketList.completed} of ${bucketList.total} completed (${bucketList.filled} listed)`
                  : 'No adventures completed yet'}
              </p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-sand">
                <div
                  className="h-full rounded-full bg-sage-deep/75 transition-all duration-300"
                  style={{ width: `${bucketList.pct}%` }}
                />
              </div>
            </div>
            <p className="mt-5 text-xs font-medium text-sage-deep group-hover:underline">
              Open Bucket list →
            </p>
          </SummaryCard>
        </div>

        {/* More modules (only shown while upcoming modules exist) */}
        {COMING_SOON_MODULES.length > 0 && (
          <div className="space-y-4 pt-2">
            <div className="flex items-baseline justify-between">
              <h2 className="font-serif text-2xl font-normal text-ink">More modules</h2>
              <span className="text-xs text-ink-muted">Planned workspace additions</span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {COMING_SOON_MODULES.map((mod) => (
                <div
                  key={mod.id}
                  aria-disabled="true"
                  className="cursor-not-allowed rounded-3xl border border-dashed border-oat/90 bg-sand/35 p-5 opacity-75"
                >
                  <span className="inline-flex rounded-full border border-oat/80 bg-cream px-2.5 py-0.5 text-[10px] font-medium text-ink-muted">
                    Coming soon
                  </span>
                  <h3 className="mt-3 font-serif text-xl text-ink-soft">{mod.name}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">{mod.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </main>
  )
}
