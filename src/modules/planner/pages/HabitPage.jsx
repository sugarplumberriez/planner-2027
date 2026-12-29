import { Link } from 'react-router-dom'
import PageShell, { SaveBadge } from '../components/PageShell'
import { DAYS_2027, MONTHS_2027 } from '../data/calendar2027'
import { usePlannerStorage } from '../hooks/usePlannerStorage'

const INITIAL_HABIT = {
  name: '',
  days: {},
}

export default function HabitPage() {
  const [habit, setHabit, { saveState }] = usePlannerStorage('habit-annual', INITIAL_HABIT)

  const doneCount = Object.values(habit.days ?? {}).filter(Boolean).length
  const totalDays = DAYS_2027.length
  const pct = Math.round((doneCount / totalDays) * 100)

  const handleNameChange = (e) => {
    const name = e.target.value
    setHabit((prev) => ({ ...prev, name }))
  }

  const handleToggleDay = (dateISO) => {
    setHabit(
      (prev) => {
        const nextDays = { ...(prev.days ?? {}) }
        if (nextDays[dateISO]) {
          delete nextDays[dateISO]
        } else {
          nextDays[dateISO] = true
        }
        return { ...prev, days: nextDays }
      },
      { immediate: true },
    )
  }

  return (
    <PageShell
      eyebrow="Section 07 · Consistency"
      title="Annual habit tracker"
      subtitle="Focus on one meaningful daily habit across all 365 days of 2027. Click any circle to toggle whether it was completed."
      badge={`${doneCount} / ${totalDays} days (${pct}%)`}
      accent="bg-sage/80"
      headerRight={
        <div className="flex items-center gap-2.5">
          <Link
            to="/habits"
            className="rounded-full border border-oat bg-sage/50 px-3.5 py-1.5 text-[11px] font-medium text-ink transition hover:bg-sage"
          >
            View all habits →
          </Link>
          <SaveBadge state={saveState} />
        </div>
      }
    >
      <div className="flex flex-col gap-4 rounded-3xl border border-oat/80 bg-paper p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)] sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <label htmlFor="annual-habit-name" className="min-w-0 flex-1 space-y-1.5">
          <span className="block text-[11px] font-medium uppercase tracking-[0.16em] text-ink-muted">
            My 2027 habit
          </span>
          <input
            id="annual-habit-name"
            type="text"
            value={habit.name}
            onChange={handleNameChange}
            placeholder="e.g. Read 20 minutes, Morning walk, Journal…"
            className="w-full rounded-2xl border border-oat/80 bg-cream px-4 py-2.5 font-serif text-2xl text-ink outline-none transition placeholder:text-ink-muted/60 focus:border-taupe focus:bg-paper"
          />
        </label>

        <div className="flex shrink-0 items-center gap-4 text-xs text-ink-soft">
          <span className="inline-flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded-full border border-oat bg-cream" />
            Not done
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded-full border border-sage-deep bg-sage-deep" />
            Done
          </span>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {MONTHS_2027.map((month) => {
          const monthDone = month.days.filter((d) => habit.days?.[d.date]).length
          return (
            <div
              key={month.slug}
              className="rounded-3xl border border-oat/80 bg-paper p-4 shadow-[0_2px_16px_rgba(62,55,49,0.03)]"
            >
              <div className="mb-3 flex items-baseline justify-between border-b border-oat/60 pb-2">
                <h2 className="font-serif text-xl font-normal text-ink">{month.name}</h2>
                <span className="text-[11px] font-medium text-ink-muted">
                  {monthDone}/{month.daysCount}
                </span>
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {month.days.map((d) => {
                  const checked = Boolean(habit.days?.[d.date])
                  return (
                    <button
                      key={d.date}
                      type="button"
                      onClick={() => handleToggleDay(d.date)}
                      aria-pressed={checked}
                      aria-label={`${month.name} ${d.day}, 2027 — ${checked ? 'completed' : 'not completed'}`}
                      title={`${d.dayName}, ${d.day} ${month.name}`}
                      className={`flex aspect-square items-center justify-center rounded-full border text-[10px] font-medium transition ${
                        checked
                          ? 'border-sage-deep bg-sage-deep text-paper shadow-[0_1px_2px_rgba(62,55,49,0.12)]'
                          : 'border-oat bg-cream/80 text-ink-muted hover:border-sage-deep/60 hover:bg-sage/40 hover:text-ink'
                      }`}
                    >
                      {d.day}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </PageShell>
  )
}
