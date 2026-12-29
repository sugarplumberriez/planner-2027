import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import ManageHabitsModal from './components/ManageHabitsModal'
import HabitHeatmapCard from './components/HabitHeatmapCard'
import HabitComparisonChart from './components/HabitComparisonChart'
import { CHART_PALETTE, buildHabitAnalytics } from './utils/habitAnalytics'
import {
  addHabitToCentralList,
  deleteHabitFromCentralList,
  readAllYearHabitChecks,
  readAnnualFocusHabit,
  readHabitsList,
  renameHabitInCentralList,
} from './utils/habitsStorage'

function loadHabitSnapshot() {
  const habits = readHabitsList()
  const checksByHabit = readAllYearHabitChecks()
  const analyticsList = habits.map((habit) =>
    buildHabitAnalytics(habit, checksByHabit[habit.id] ?? {}),
  )
  const annualFocusRaw = readAnnualFocusHabit()
  const annualFocus = annualFocusRaw
    ? buildHabitAnalytics(
        { id: '__annual-focus__', name: annualFocusRaw.name },
        annualFocusRaw.days,
      )
    : null
  return { habits, analyticsList, annualFocus }
}

export default function HabitsPage() {
  const { key: locationKey } = useLocation()
  const [snapshot, setSnapshot] = useState(() => loadHabitSnapshot())
  const [modalOpen, setModalOpen] = useState(false)

  const refresh = () => setSnapshot(loadHabitSnapshot())

  useEffect(() => {
    refresh()
    window.addEventListener('storage', refresh)
    window.addEventListener('focus', refresh)
    return () => {
      window.removeEventListener('storage', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [locationKey])

  const handleAdd = (name) => {
    addHabitToCentralList(name)
    refresh()
  }

  const handleRename = (habitId, name) => {
    renameHabitInCentralList(habitId, name)
    refresh()
  }

  const handleDelete = (habitId) => {
    deleteHabitFromCentralList(habitId)
    refresh()
  }

  const { habits, analyticsList, annualFocus } = snapshot

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-8 sm:py-12">
      <section className="space-y-8">
        {/* Header */}
        <header className="flex flex-col gap-4 border-b border-oat/70 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-muted">
              Module · Analytics & insights
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-serif text-4xl font-normal tracking-tight text-ink sm:text-5xl">
                Habit Tracker 2027
              </h1>
              <span className="rounded-full bg-sage/75 px-3 py-1 text-xs font-medium text-ink-soft">
                {habits.length} {habits.length === 1 ? 'habit' : 'habits'}
              </span>
            </div>
            <p className="max-w-2xl text-sm leading-relaxed text-ink-soft">
              Live heatmaps, streaks, and monthly completion insights read directly from your
              Planner 2027 monthly Habit sheets.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/planner/month/jan/habits"
              className="rounded-full border border-oat bg-paper px-4 py-2 text-xs font-medium text-ink-soft transition hover:bg-sand hover:text-ink"
            >
              Check off in Planner →
            </Link>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="rounded-full bg-sage px-5 py-2 text-xs font-medium text-ink shadow-[0_1px_2px_rgba(62,55,49,0.06)] transition hover:bg-sage/80"
            >
              Manage habits
            </button>
          </div>
        </header>

        {/* Empty state */}
        {analyticsList.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-oat bg-paper px-6 py-16 text-center shadow-[0_2px_16px_rgba(62,55,49,0.02)]">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-muted">
              Ready when you are
            </p>
            <h2 className="mt-2 font-serif text-3xl font-normal text-ink">
              No habits tracked yet
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
              Create your first habit here — it will automatically appear in every monthly Habits
              tab inside Planner 2027 so you can check off days seamlessly.
            </p>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="mt-6 rounded-full bg-sage px-6 py-2.5 text-xs font-medium text-ink transition hover:bg-sage/80"
            >
              + Add your first habit
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Comparison bar chart */}
            <HabitComparisonChart analyticsList={analyticsList} />

            {/* Per-habit heatmap & statistics cards */}
            <div className="space-y-5">
              {analyticsList.map((item, idx) => (
                <HabitHeatmapCard
                  key={item.id}
                  analytics={item}
                  accentColor={CHART_PALETTE[idx % CHART_PALETTE.length]}
                />
              ))}
            </div>
          </div>
        )}

        {/* Connected Annual Focus Habit from Planner Section 07 */}
        {annualFocus && (
          <div className="space-y-3 pt-2">
            <div className="flex items-baseline justify-between">
              <h2 className="font-serif text-2xl font-normal text-ink">
                Annual focus habit
              </h2>
              <Link
                to="/planner/habit"
                className="text-xs font-medium text-sage-deep hover:underline"
              >
                Open in Planner 2027 →
              </Link>
            </div>
            <HabitHeatmapCard
              analytics={annualFocus}
              accentColor="#627a5d"
              badge="From Planner Section 07"
            />
          </div>
        )}
      </section>

      <ManageHabitsModal
        open={modalOpen}
        habits={habits}
        onClose={() => setModalOpen(false)}
        onAdd={handleAdd}
        onRename={handleRename}
        onDelete={handleDelete}
      />
    </main>
  )
}
