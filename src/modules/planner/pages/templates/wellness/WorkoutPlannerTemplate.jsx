import { usePlannerStorage } from '../../../hooks/usePlannerStorage'
import { CheckboxCircle, ChecklistBlock, DAYS_OF_WEEK, TextInput } from '../shared'

function createInitial() {
  return DAYS_OF_WEEK.reduce((acc, day) => {
    acc[day] = { focus: '', exercises: [], time: '', done: false }
    return acc
  }, {})
}

export default function WorkoutPlannerTemplate({ slug }) {
  const [plan, setPlan] = usePlannerStorage(`template-${slug}`, createInitial)

  const updateDay = (day, patch, immediate = false) => {
    setPlan(
      (prev) => ({
        ...createInitial(),
        ...prev,
        [day]: { ...(prev?.[day] ?? {}), ...patch },
      }),
      { immediate },
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {DAYS_OF_WEEK.map((day) => {
        const entry = plan?.[day] ?? { focus: '', exercises: [], time: '', done: false }
        return (
          <div
            key={day}
            className={`flex flex-col gap-3 rounded-3xl border p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)] transition ${
              entry.done ? 'border-sage-deep/40 bg-sage/25' : 'border-oat/80 bg-paper'
            }`}
          >
            <div className="flex items-center justify-between border-b border-oat/60 pb-2.5">
              <h2 className="font-serif text-2xl font-normal text-ink">{day}</h2>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-ink-muted">{entry.done ? 'Done' : 'Mark done'}</span>
                <CheckboxCircle
                  checked={Boolean(entry.done)}
                  onChange={() => updateDay(day, { done: !entry.done }, true)}
                  ariaLabel={`Mark ${day} workout done`}
                />
              </div>
            </div>

            <div className="grid grid-cols-[1fr_92px] gap-2">
              <label className="block space-y-1">
                <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">Focus</span>
                <textarea
                  rows={1}
                  value={entry.focus}
                  onChange={(e) => updateDay(day, { focus: e.target.value })}
                  placeholder="Upper body, Cardio, Rest…"
                  aria-label={`${day} focus`}
                  className="w-full resize-none rounded-xl border border-oat/75 bg-cream/65 px-2.5 py-1.5 text-xs text-ink outline-none focus:border-taupe focus:bg-paper"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">Time</span>
                <TextInput
                  value={entry.time}
                  onChange={(e) => updateDay(day, { time: e.target.value })}
                  ariaLabel={`${day} duration`}
                  placeholder="45 min"
                  className="w-full"
                />
              </label>
            </div>

            <ChecklistBlock
              title="Exercises"
              tone="bg-cream/55"
              items={entry.exercises ?? []}
              onChange={(exercises, immediate) => updateDay(day, { exercises }, immediate)}
              placeholder="Add exercise…"
            />
          </div>
        )
      })}
    </div>
  )
}
