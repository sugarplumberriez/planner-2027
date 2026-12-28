import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { SaveBadge } from '../../components/PageShell'
import { createId, usePlannerStorage } from '../../hooks/usePlannerStorage'

export default function MonthHabitsTab() {
  const { month } = useOutletContext()
  const [habits, setHabits, { saveState }] = usePlannerStorage(`${month.slug}-habits`, [])
  const [draftName, setDraftName] = useState('')

  const list = Array.isArray(habits) ? habits : []

  const totalSlots = list.length * month.daysCount
  const totalDone = list.reduce(
    (sum, habit) => sum + month.days.filter((d) => habit.days?.[d.date]).length,
    0,
  )
  const overallPct = totalSlots === 0 ? 0 : Math.round((totalDone / totalSlots) * 100)

  const handleAddHabit = (e) => {
    e.preventDefault()
    const trimmed = draftName.trim()
    if (!trimmed) return
    setHabits(
      (prev) => {
        const base = Array.isArray(prev) ? prev : []
        return [...base, { id: createId(), name: trimmed, days: {} }]
      },
      { immediate: true },
    )
    setDraftName('')
  }

  const handleRename = (habitId, name) => {
    setHabits((prev) =>
      (Array.isArray(prev) ? prev : []).map((habit) =>
        habit.id === habitId ? { ...habit, name } : habit,
      ),
    )
  }

  const handleToggleDay = (habitId, dateISO) => {
    setHabits(
      (prev) =>
        (Array.isArray(prev) ? prev : []).map((habit) => {
          if (habit.id !== habitId) return habit
          const nextDays = { ...(habit.days ?? {}) }
          if (nextDays[dateISO]) {
            delete nextDays[dateISO]
          } else {
            nextDays[dateISO] = true
          }
          return { ...habit, days: nextDays }
        }),
      { immediate: true },
    )
  }

  const handleRemoveHabit = (habitId) => {
    setHabits(
      (prev) => (Array.isArray(prev) ? prev : []).filter((habit) => habit.id !== habitId),
      { immediate: true },
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-3xl border border-oat/80 bg-paper px-5 py-4 shadow-[0_2px_16px_rgba(62,55,49,0.03)] sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-0.5">
          <h2 className="font-serif text-2xl font-normal text-ink">
            {month.name} habit tracker
          </h2>
          <p className="text-xs text-ink-soft">
            Track daily habits across all {month.daysCount} days of {month.name}. Click any cell to toggle completion.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="rounded-full bg-sage/65 px-3 py-1 text-[11px] font-medium text-ink-soft">
            {totalDone}/{totalSlots} ({overallPct}%)
          </span>
          <SaveBadge state={saveState} />
        </div>
      </div>

      <div className="rounded-3xl border border-oat/80 bg-paper p-4 shadow-[0_2px_16px_rgba(62,55,49,0.03)] sm:p-6">
        <form onSubmit={handleAddHabit} className="mb-5 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={draftName}
            onChange={(e) => setDraftName(e.target.value)}
            placeholder="Add a custom habit (e.g. Morning walk, Journal, Stretch)…"
            aria-label="New habit name"
            className="min-w-0 flex-1 rounded-2xl border border-oat/80 bg-cream px-4 py-2 text-xs text-ink outline-none transition placeholder:text-ink-muted/70 focus:border-taupe focus:bg-paper"
          />
          <button
            type="submit"
            className="shrink-0 rounded-full bg-sage/85 px-5 py-2 text-xs font-medium text-ink transition hover:bg-sage"
          >
            + Add habit
          </button>
        </form>

        <div className="overflow-x-auto pb-2">
          <table className="w-full border-separate border-spacing-y-1.5 text-left">
            <thead>
              <tr>
                <th className="sticky left-0 z-10 min-w-[160px] bg-paper pr-2 pb-2 text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted">
                  Habit
                </th>
                {month.days.map((d) => {
                  const isWeekend = d.dayShort === 'Sat' || d.dayShort === 'Sun'
                  return (
                    <th
                      key={d.date}
                      data-day={d.day}
                      title={`${d.dayName}, ${month.name} ${d.day}`}
                      className={`min-w-[22px] px-0 pb-2 text-center align-bottom font-normal ${
                        isWeekend ? 'text-blush-deep/80' : 'text-ink-muted'
                      }`}
                    >
                      <span className="block text-[9px] uppercase leading-tight">{d.dayInitial}</span>
                      <span className="block text-[10px] font-medium leading-tight text-ink-soft">{d.day}</span>
                    </th>
                  )
                })}
                <th className="min-w-[58px] pb-2 pl-2 text-right text-[11px] font-medium uppercase tracking-[0.12em] text-ink-muted">
                  Done
                </th>
              </tr>
            </thead>
            <tbody>
              {list.length === 0 ? (
                <tr>
                  <td
                    colSpan={month.daysCount + 2}
                    className="rounded-2xl border border-dashed border-oat bg-cream/60 px-4 py-10 text-center text-xs italic text-ink-muted"
                  >
                    No habits added for {month.name} yet. Add your first habit above to start tracking.
                  </td>
                </tr>
              ) : (
                list.map((habit) => {
                  const rowDone = month.days.filter((d) => habit.days?.[d.date]).length
                  return (
                    <tr key={habit.id} className="group">
                      <td className="sticky left-0 z-10 rounded-l-2xl border-y border-l border-oat/70 bg-cream/95 py-1.5 pr-1.5 pl-2.5">
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={habit.name}
                            onChange={(e) => handleRename(habit.id, e.target.value)}
                            aria-label={`Habit name ${habit.name}`}
                            placeholder="Habit name"
                            className="min-w-0 flex-1 bg-transparent text-xs font-medium text-ink outline-none placeholder:text-ink-muted/65"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveHabit(habit.id)}
                            aria-label={`Delete habit ${habit.name || 'row'}`}
                            className="shrink-0 rounded-full px-1.5 py-0.5 text-sm leading-none text-ink-muted opacity-60 transition hover:bg-blush/60 hover:text-blush-deep hover:opacity-100"
                          >
                            ×
                          </button>
                        </div>
                      </td>

                      {month.days.map((d) => {
                        const checked = Boolean(habit.days?.[d.date])
                        const isWeekend = d.dayShort === 'Sat' || d.dayShort === 'Sun'
                        return (
                          <td
                            key={d.date}
                            className={`border-y border-oat/60 px-0 py-1.5 text-center ${
                              isWeekend ? 'bg-blush/15' : 'bg-cream/60'
                            }`}
                          >
                            <button
                              type="button"
                              aria-pressed={checked}
                              aria-label={`${habit.name || 'Habit'} on ${month.name} ${d.day}, 2027 — ${checked ? 'done' : 'not done'}`}
                              title={`${habit.name || 'Habit'} · ${d.dayShort}, ${month.name} ${d.day}`}
                              onClick={() => handleToggleDay(habit.id, d.date)}
                              className={`mx-auto flex h-[18px] w-[18px] items-center justify-center rounded-full border text-[9px] font-medium transition ${
                                checked
                                  ? 'border-sage-deep bg-sage-deep text-paper shadow-[0_1px_2px_rgba(62,55,49,0.12)]'
                                  : 'border-oat bg-paper text-transparent hover:border-sage-deep/70 hover:bg-sage/45'
                              }`}
                            >
                              ✓
                            </button>
                          </td>
                        )
                      })}

                      <td className="rounded-r-2xl border-y border-r border-oat/70 bg-cream/95 py-1.5 pr-2.5 pl-2 text-right text-[11px] font-medium whitespace-nowrap text-ink-soft">
                        <span>
                          {rowDone}/{month.daysCount}
                        </span>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-oat/50 pt-3 text-[11px] text-ink-muted">
          <span>Scroll horizontally to view all {month.daysCount} days on smaller screens.</span>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full border border-oat bg-paper" />
              Not done
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full border border-sage-deep bg-sage-deep" />
              Done
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-blush/35" />
              Weekend
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
