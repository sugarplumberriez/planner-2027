import { useEffect, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { SaveBadge } from '../../components/PageShell'
import {
  addHabitToCentralList,
  deleteHabitFromCentralList,
  readHabitsList,
  readMonthHabitsData,
  renameHabitInCentralList,
  toggleMonthHabitDay,
} from '../../../habits/utils/habitsStorage'

export default function MonthHabitsTab() {
  const { month } = useOutletContext()
  const [habitsList, setHabitsList] = useState(() => readHabitsList())
  const [monthData, setMonthData] = useState(() => readMonthHabitsData(month.slug))
  const [draftName, setDraftName] = useState('')
  const [saveState, setSaveState] = useState('saved')

  // Refresh whenever month changes, tab refocuses, or localStorage updates
  useEffect(() => {
    const sync = () => {
      setHabitsList(readHabitsList())
      setMonthData(readMonthHabitsData(month.slug))
      setSaveState('saved')
    }
    sync()
    window.addEventListener('storage', sync)
    window.addEventListener('focus', sync)
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener('focus', sync)
    }
  }, [month.slug])

  const totalSlots = habitsList.length * month.daysCount
  const totalDone = habitsList.reduce(
    (sum, habit) => sum + month.days.filter((d) => Boolean(monthData[habit.id]?.[d.date])).length,
    0,
  )
  const overallPct = totalSlots === 0 ? 0 : Math.round((totalDone / totalSlots) * 100)

  const handleAddHabit = (e) => {
    e.preventDefault()
    const trimmed = draftName.trim()
    if (!trimmed) return
    setHabitsList(addHabitToCentralList(trimmed))
    setDraftName('')
    setSaveState('saved')
  }

  const handleRename = (habitId, name) => {
    setHabitsList(renameHabitInCentralList(habitId, name))
    setSaveState('saved')
  }

  const handleToggleDay = (habitId, dateISO) => {
    setMonthData(toggleMonthHabitDay(month.slug, habitId, dateISO))
    setSaveState('saved')
  }

  const handleRemoveHabit = (habitId) => {
    setHabitsList(deleteHabitFromCentralList(habitId))
    setSaveState('saved')
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-3xl border border-oat/80 bg-paper px-5 py-4 shadow-[0_2px_16px_rgba(62,55,49,0.03)] sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-0.5">
          <h2 className="font-serif text-2xl font-normal text-ink">
            {month.name} habit tracker
          </h2>
          <p className="text-xs text-ink-soft">
            Shared habit list synced across all 12 months and{' '}
            <Link to="/habits" className="font-medium text-sage-deep hover:underline">
              Habit Tracker 2027 →
            </Link>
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
            placeholder="Add a shared habit (syncs across all 12 months)…"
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
              {habitsList.length === 0 ? (
                <tr>
                  <td
                    colSpan={month.daysCount + 2}
                    className="rounded-2xl border border-dashed border-oat bg-cream/60 px-4 py-10 text-center text-xs italic text-ink-muted"
                  >
                    No habits created yet. Add your first habit above — it will automatically appear in every month and in Habit Tracker 2027.
                  </td>
                </tr>
              ) : (
                habitsList.map((habit) => {
                  const rowDone = month.days.filter((d) => Boolean(monthData[habit.id]?.[d.date])).length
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
                            title="Removes habit from all months"
                            className="shrink-0 rounded-full px-1.5 py-0.5 text-sm leading-none text-ink-muted opacity-60 transition hover:bg-blush/60 hover:text-blush-deep hover:opacity-100"
                          >
                            ×
                          </button>
                        </div>
                      </td>

                      {month.days.map((d) => {
                        const checked = Boolean(monthData[habit.id]?.[d.date])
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
          <span>
            Habit names are shared in <code className="rounded bg-sand px-1 text-[10px]">dashboard-habits-list</code>; checkmarks save per month.
          </span>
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
