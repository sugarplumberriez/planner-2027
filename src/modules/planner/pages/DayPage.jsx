import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import PageShell, { SaveBadge } from '../components/PageShell'
import { getDayData, getNextDay, getPrevDay } from '../data/calendar2027.ts'
import { createId, usePlannerStorage } from '../hooks/usePlannerStorage'
import NotFoundPage from './NotFoundPage'

const SCHEDULE_HOURS = Array.from({ length: 17 }, (_, i) => {
  const hour = i + 6
  return `${String(hour).padStart(2, '0')}:00`
})

function createDefaultSchedule() {
  return SCHEDULE_HOURS.reduce((acc, hour) => {
    acc[hour] = ''
    return acc
  }, {})
}

function createDefaultDayData() {
  return {
    top3: [
      { text: '', done: false },
      { text: '', done: false },
      { text: '', done: false },
    ],
    todos: [],
    schedule: createDefaultSchedule(),
    water: 0,
    notes: '',
  }
}

function normalizeDayData(raw) {
  const defaults = createDefaultDayData()
  if (!raw || typeof raw !== 'object') return defaults

  const rawTop3 = Array.isArray(raw.top3) ? raw.top3 : []
  const top3 = [0, 1, 2].map((idx) => {
    const entry = rawTop3[idx]
    if (typeof entry === 'string') return { text: entry, done: false }
    if (entry && typeof entry === 'object') {
      return { text: String(entry.text ?? ''), done: Boolean(entry.done) }
    }
    return { text: '', done: false }
  })

  return {
    top3,
    todos: Array.isArray(raw.todos) ? raw.todos : [],
    schedule: {
      ...createDefaultSchedule(),
      ...(raw.schedule && typeof raw.schedule === 'object' ? raw.schedule : {}),
    },
    water: typeof raw.water === 'number' ? Math.max(0, Math.min(8, raw.water)) : 0,
    notes: typeof raw.notes === 'string' ? raw.notes : '',
  }
}

function WaterGlassIcon({ filled }) {
  return (
    <svg
      viewBox="0 0 28 34"
      className="h-9 w-7 transition-transform duration-150"
      aria-hidden="true"
    >
      {/* Glass body */}
      <path
        d="M4 4h20l-2.4 25a2.5 2.5 0 0 1-2.5 2.3H8.9a2.5 2.5 0 0 1-2.5-2.3L4 4z"
        fill={filled ? '#d5e4ee' : '#fffdf9'}
        stroke={filled ? '#5c7c93' : '#b9ada0'}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Water fill */}
      {filled && (
        <path
          d="M5.6 13.5c2.8-1.4 5.6 1.4 8.4 0s5.6-1.4 8.4 0l-1.5 15.2a1.4 1.4 0 0 1-1.4 1.2H8.5a1.4 1.4 0 0 1-1.4-1.2L5.6 13.5z"
          fill="#8fb1c8"
          opacity="0.85"
        />
      )}
      {/* Subtle rim shine */}
      <path
        d="M8.5 8l1.2 17"
        stroke={filled ? '#fffdf9' : '#e6ddd0'}
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.65"
      />
    </svg>
  )
}

function DayPlannerContent({ day }) {
  const [rawData, setData, { saveState, flush }] = usePlannerStorage(
    `day-${day.date}`,
    createDefaultDayData,
  )
  const [todoDraft, setTodoDraft] = useState('')

  const data = normalizeDayData(rawData)
  const prevDay = getPrevDay(day.date)
  const nextDay = getNextDay(day.date)

  const todosDone = data.todos.filter((t) => t.done).length
  const todosTotal = data.todos.length

  const updateDay = (updater, immediate = false) => {
    setData((prev) => updater(normalizeDayData(prev)), { immediate })
  }

  const handleTop3Text = (index, text) => {
    updateDay((curr) => {
      const top3 = curr.top3.map((item, i) => (i === index ? { ...item, text } : item))
      return { ...curr, top3 }
    })
  }

  const handleTop3Toggle = (index) => {
    updateDay((curr) => {
      const top3 = curr.top3.map((item, i) =>
        i === index ? { ...item, done: !item.done } : item,
      )
      return { ...curr, top3 }
    }, true)
  }

  const handleAddTodo = (e) => {
    e.preventDefault()
    const trimmed = todoDraft.trim()
    if (!trimmed) return
    updateDay(
      (curr) => ({
        ...curr,
        todos: [...curr.todos, { id: createId(), text: trimmed, done: false }],
      }),
      true,
    )
    setTodoDraft('')
  }

  const handleToggleTodo = (id) => {
    updateDay(
      (curr) => ({
        ...curr,
        todos: curr.todos.map((item) => (item.id === id ? { ...item, done: !item.done } : item)),
      }),
      true,
    )
  }

  const handleUpdateTodo = (id, text) => {
    updateDay((curr) => ({
      ...curr,
      todos: curr.todos.map((item) => (item.id === id ? { ...item, text } : item)),
    }))
  }

  const handleRemoveTodo = (id) => {
    updateDay(
      (curr) => ({
        ...curr,
        todos: curr.todos.filter((item) => item.id !== id),
      }),
      true,
    )
  }

  const handleScheduleChange = (hour, text) => {
    updateDay((curr) => ({
      ...curr,
      schedule: { ...curr.schedule, [hour]: text },
    }))
  }

  const handleWaterClick = (glassNumber) => {
    updateDay(
      (curr) => ({
        ...curr,
        water: curr.water === glassNumber ? glassNumber - 1 : glassNumber,
      }),
      true,
    )
  }

  const handleNotesChange = (notes) => {
    updateDay((curr) => ({ ...curr, notes }))
  }

  return (
    <PageShell
      eyebrow={`Day ${day.dayOfYear} of 365 · Week ${day.weekNumber} · ${day.monthName} 2027`}
      title={`${day.dayName}, ${day.dayOfMonth} ${day.monthName} 2027`}
      subtitle={`Daily sheet auto-saved locally to dashboard-planner-day-${day.date}.`}
      badge={`Day ${day.dayOfYear} of 365`}
      accent="bg-blush/75"
      headerRight={
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <SaveBadge state={saveState} />
          {prevDay ? (
            <Link
              to={`/planner/day/${prevDay.date}`}
              onClick={flush}
              className="rounded-full border border-oat bg-paper px-3.5 py-1.5 text-ink-soft transition hover:bg-sand hover:text-ink"
            >
              ◀ Prev Day
            </Link>
          ) : (
            <span className="cursor-not-allowed rounded-full border border-oat/60 bg-cream px-3.5 py-1.5 text-ink-muted/60">
              ◀ Prev Day
            </span>
          )}
          <Link
            to={`/planner/week/${day.weekNumber}`}
            onClick={flush}
            className="rounded-full border border-oat bg-sage/45 px-3.5 py-1.5 font-medium text-ink transition hover:bg-sage/80"
          >
            Week {day.weekNumber}
          </Link>
          <Link
            to={`/planner/month/${day.monthSlug}/calendar`}
            onClick={flush}
            className="rounded-full border border-oat bg-paper px-3.5 py-1.5 text-ink-soft transition hover:bg-sand hover:text-ink"
          >
            {day.monthName}
          </Link>
          {nextDay ? (
            <Link
              to={`/planner/day/${nextDay.date}`}
              onClick={flush}
              className="rounded-full border border-oat bg-paper px-3.5 py-1.5 text-ink-soft transition hover:bg-sand hover:text-ink"
            >
              Next Day ▶
            </Link>
          ) : (
            <span className="cursor-not-allowed rounded-full border border-oat/60 bg-cream px-3.5 py-1.5 text-ink-muted/60">
              Next Day ▶
            </span>
          )}
        </div>
      }
    >
      <div className="grid gap-5 lg:grid-cols-[1.05fr_1fr]">
        {/* Left column: Top 3, To-do, Water tracker, Notes */}
        <div className="space-y-5">
          {/* Top 3 priorities */}
          <section className="rounded-3xl border border-oat/80 bg-butter/30 p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)] sm:p-6">
            <div className="mb-4 flex items-baseline justify-between">
              <h2 className="font-serif text-2xl font-normal text-ink">Top 3 priorities</h2>
              <span className="text-[11px] font-medium text-ink-muted">
                {data.top3.filter((p) => p.done).length}/3 done
              </span>
            </div>
            <div className="space-y-2.5">
              {data.top3.map((item, idx) => (
                <div
                  key={idx}
                  className={`flex items-center gap-3 rounded-2xl border px-3 py-2.5 transition ${
                    item.done
                      ? 'border-sage bg-sage/35'
                      : 'border-oat/80 bg-paper/95 focus-within:border-taupe'
                  }`}
                >
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={item.done}
                    aria-label={`Mark Top 3 priority ${idx + 1} as ${item.done ? 'not done' : 'done'}`}
                    onClick={() => handleTop3Toggle(idx)}
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-medium transition ${
                      item.done
                        ? 'border-sage-deep bg-sage-deep text-paper'
                        : 'border-taupe/80 bg-cream text-ink-muted hover:border-sage-deep hover:text-ink'
                    }`}
                  >
                    {item.done ? '✓' : idx + 1}
                  </button>
                  <input
                    id={`top3-${idx + 1}`}
                    type="text"
                    value={item.text}
                    onChange={(e) => handleTop3Text(idx, e.target.value)}
                    placeholder={`Priority ${idx + 1}…`}
                    aria-label={`Top priority ${idx + 1}`}
                    className={`min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-ink-muted/65 ${
                      item.done ? 'text-ink-soft line-through' : 'text-ink'
                    }`}
                  />
                </div>
              ))}
            </div>
          </section>

          {/* To-do checklist */}
          <section className="rounded-3xl border border-oat/80 bg-paper p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)] sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h2 className="font-serif text-2xl font-normal text-ink">To-do</h2>
                <p className="text-[11px] text-ink-muted">
                  Progress syncs automatically to Week {day.weekNumber}
                </p>
              </div>
              <span
                data-testid="daily-todo-count"
                className="rounded-full bg-sage/60 px-3 py-1 text-[11px] font-medium text-ink-soft"
              >
                {todosDone}/{todosTotal} done
              </span>
            </div>

            <div className="space-y-2">
              {data.todos.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-oat bg-cream/60 px-3 py-5 text-center text-xs italic text-ink-muted">
                  No tasks for today yet
                </p>
              ) : (
                data.todos.map((item, idx) => (
                  <div
                    key={item.id}
                    className={`flex items-center gap-2.5 rounded-2xl border px-3 py-2.5 transition ${
                      item.done
                        ? 'border-sage bg-sage/35'
                        : 'border-oat/75 bg-cream/70 focus-within:border-taupe focus-within:bg-paper'
                    }`}
                  >
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={item.done}
                      aria-label={`Mark daily task ${idx + 1} as ${item.done ? 'not done' : 'done'}`}
                      onClick={() => handleToggleTodo(item.id)}
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-medium transition ${
                        item.done
                          ? 'border-sage-deep bg-sage-deep text-paper'
                          : 'border-taupe/80 bg-paper text-transparent hover:border-sage-deep'
                      }`}
                    >
                      ✓
                    </button>
                    <input
                      type="text"
                      value={item.text}
                      onChange={(e) => handleUpdateTodo(item.id, e.target.value)}
                      aria-label={`Daily task ${idx + 1}`}
                      className={`min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-ink-muted/65 ${
                        item.done ? 'text-ink-soft line-through' : 'text-ink'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveTodo(item.id)}
                      aria-label={`Delete task ${item.text || idx + 1}`}
                      className="shrink-0 rounded-full px-1.5 py-0.5 text-sm leading-none text-ink-muted opacity-60 transition hover:bg-blush/60 hover:text-blush-deep hover:opacity-100"
                    >
                      ×
                    </button>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleAddTodo} className="mt-4 flex gap-2 border-t border-oat/50 pt-3">
              <input
                type="text"
                value={todoDraft}
                onChange={(e) => setTodoDraft(e.target.value)}
                placeholder="Add a task for today…"
                aria-label="New daily task"
                className="min-w-0 flex-1 rounded-xl border border-oat/80 bg-cream px-3 py-2 text-xs text-ink outline-none transition placeholder:text-ink-muted/70 focus:border-taupe focus:bg-paper"
              />
              <button
                type="submit"
                className="shrink-0 rounded-full bg-sage/85 px-4 py-2 text-[11px] font-medium text-ink transition hover:bg-sage"
              >
                + Add
              </button>
            </form>
          </section>

          {/* Water tracker */}
          <section className="rounded-3xl border border-oat/80 bg-mist/35 p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)] sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h2 className="font-serif text-2xl font-normal text-ink">Water tracker</h2>
                <p className="text-[11px] text-ink-soft">Click a glass to update today’s hydration</p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  data-testid="water-count"
                  className="rounded-full bg-paper/90 px-3 py-1 text-[11px] font-medium text-ink-soft"
                >
                  {data.water} / 8 glasses
                </span>
                {data.water > 0 && (
                  <button
                    type="button"
                    onClick={() => updateDay((curr) => ({ ...curr, water: 0 }), true)}
                    className="rounded-full px-2 py-1 text-[11px] text-ink-muted transition hover:bg-paper hover:text-ink"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
              {Array.from({ length: 8 }, (_, idx) => {
                const glassNumber = idx + 1
                const filled = glassNumber <= data.water
                return (
                  <button
                    key={glassNumber}
                    type="button"
                    aria-pressed={filled}
                    aria-label={`Water glass ${glassNumber} of 8 (${filled ? 'filled' : 'empty'})`}
                    onClick={() => handleWaterClick(glassNumber)}
                    className={`flex flex-col items-center justify-center gap-1 rounded-2xl border py-2.5 transition ${
                      filled
                        ? 'border-[#8fb1c8] bg-paper shadow-[0_1px_4px_rgba(62,55,49,0.06)]'
                        : 'border-oat/70 bg-paper/65 hover:border-taupe hover:bg-paper'
                    }`}
                  >
                    <WaterGlassIcon filled={filled} />
                    <span className="text-[10px] font-medium text-ink-muted">{glassNumber}</span>
                  </button>
                )
              })}
            </div>
          </section>

          {/* Notes */}
          <section className="rounded-3xl border border-oat/80 bg-paper p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)] sm:p-6">
            <label htmlFor="daily-notes" className="block space-y-2.5">
              <div className="flex items-baseline justify-between">
                <span className="font-serif text-2xl font-normal text-ink">Notes</span>
                <span className="text-[11px] text-ink-muted">Freeform reflection</span>
              </div>
              <textarea
                id="daily-notes"
                rows={7}
                value={data.notes}
                onChange={(e) => handleNotesChange(e.target.value)}
                placeholder="Write thoughts, highlights, ideas, or anything you want to remember about today…"
                className="w-full resize-y rounded-2xl border border-oat/80 bg-cream/65 p-4 text-sm leading-relaxed text-ink outline-none transition placeholder:text-ink-muted/65 focus:border-taupe focus:bg-paper"
              />
            </label>
          </section>
        </div>

        {/* Right column: Hourly schedule 06:00 – 22:00 */}
        <section className="rounded-3xl border border-oat/80 bg-paper p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)] sm:p-6">
          <div className="mb-4 flex items-baseline justify-between border-b border-oat/60 pb-3">
            <div>
              <h2 className="font-serif text-2xl font-normal text-ink">Schedule</h2>
              <p className="text-[11px] text-ink-muted">Hourly plan from 06:00 to 22:00</p>
            </div>
            <span className="rounded-full bg-sand/75 px-3 py-1 text-[11px] font-medium text-ink-soft">
              17 hours
            </span>
          </div>

          <div className="divide-y divide-oat/50">
            {SCHEDULE_HOURS.map((hour) => (
              <div key={hour} className="flex items-start gap-3 py-2">
                <label
                  htmlFor={`schedule-${hour.replace(':', '')}`}
                  className="w-12 shrink-0 pt-2 text-[11px] font-medium tabular-nums text-ink-muted"
                >
                  {hour}
                </label>
                <textarea
                  id={`schedule-${hour.replace(':', '')}`}
                  rows={1}
                  value={data.schedule[hour] ?? ''}
                  onChange={(e) => handleScheduleChange(hour, e.target.value)}
                  aria-label={`Schedule note for ${hour}`}
                  placeholder="Plan or note…"
                  className="min-h-[34px] min-w-0 flex-1 resize-y rounded-xl border border-oat/60 bg-cream/55 px-3 py-1.5 text-xs leading-relaxed text-ink outline-none transition placeholder:text-ink-muted/50 focus:border-taupe focus:bg-paper"
                />
              </div>
            ))}
          </div>
        </section>
      </div>
    </PageShell>
  )
}

export default function DayPage() {
  const { date } = useParams()
  const day = getDayData(date)

  if (!day) {
    return (
      <NotFoundPage
        message={`Date "${date}" is unavailable. Use YYYY-MM-DD format between 2027-01-01 and 2027-12-31.`}
      />
    )
  }

  return <DayPlannerContent key={day.date} day={day} />
}
