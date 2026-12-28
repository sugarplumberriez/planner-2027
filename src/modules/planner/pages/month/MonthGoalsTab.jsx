import { useOutletContext } from 'react-router-dom'
import { SaveBadge } from '../../components/PageShell'
import { usePlannerStorage } from '../../hooks/usePlannerStorage'

const CARD_TONES = ['bg-sage/25', 'bg-blush/25', 'bg-butter/30']

function createDefaultGoals() {
  return [1, 2, 3].map((number) => ({
    number,
    title: '',
    actionSteps: '',
    deadline: '',
    reward: '',
    done: false,
  }))
}

export default function MonthGoalsTab() {
  const { month } = useOutletContext()
  const [goals, setGoals, { saveState }] = usePlannerStorage(
    `${month.slug}-goals`,
    createDefaultGoals,
  )

  const list = Array.isArray(goals) && goals.length === 3 ? goals : createDefaultGoals()
  const achievedCount = list.filter((g) => g.done).length

  const updateGoal = (number, field, value, immediate = false) => {
    setGoals(
      (prev) => {
        const base = Array.isArray(prev) && prev.length === 3 ? prev : createDefaultGoals()
        return base.map((g) => (g.number === number ? { ...g, [field]: value } : g))
      },
      { immediate },
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-oat/80 bg-paper px-5 py-4 shadow-[0_2px_16px_rgba(62,55,49,0.03)]">
        <div className="space-y-0.5">
          <h2 className="font-serif text-2xl font-normal text-ink">
            {month.name} goals
          </h2>
          <p className="text-xs text-ink-soft">
            Focus on three clear goals for {month.name}. Every field saves automatically as you edit.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="rounded-full bg-sage/60 px-3 py-1 text-[11px] font-medium text-ink-soft">
            {achievedCount} / 3 achieved
          </span>
          <SaveBadge state={saveState} />
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {list.map((goal, idx) => (
          <div
            key={`${month.slug}-goal-${goal.number}`}
            className={`flex flex-col rounded-3xl border p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)] transition sm:p-6 ${
              goal.done ? 'border-sage-deep/50 bg-sage/35' : `border-oat/80 ${CARD_TONES[idx]}`
            }`}
          >
            <div className="mb-4 flex items-center justify-between border-b border-oat/60 pb-3">
              <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-ink-muted">
                Goal {String(goal.number).padStart(2, '0')}
              </span>
              <button
                type="button"
                role="checkbox"
                aria-checked={goal.done}
                aria-label={`Mark ${month.name} goal ${goal.number} as ${goal.done ? 'incomplete' : 'achieved'}`}
                onClick={() => updateGoal(goal.number, 'done', !goal.done, true)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition ${
                  goal.done
                    ? 'border-sage-deep bg-sage-deep text-paper'
                    : 'border-oat bg-paper/90 text-ink-soft hover:border-sage-deep/70 hover:text-ink'
                }`}
              >
                <span aria-hidden="true">{goal.done ? '✓' : '○'}</span>
                {goal.done ? 'Achieved' : 'Mark done'}
              </button>
            </div>

            <div className="flex flex-1 flex-col gap-4">
              <label htmlFor={`${month.slug}-goal-${goal.number}-title`} className="block space-y-1.5">
                <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted">
                  Goal title
                </span>
                <input
                  id={`${month.slug}-goal-${goal.number}-title`}
                  type="text"
                  value={goal.title}
                  onChange={(e) => updateGoal(goal.number, 'title', e.target.value)}
                  placeholder="What would make this month meaningful?"
                  className={`w-full rounded-2xl border border-oat/80 bg-paper/95 px-3.5 py-2.5 font-serif text-xl text-ink outline-none transition placeholder:font-sans placeholder:text-xs placeholder:text-ink-muted/65 focus:border-taupe focus:bg-paper ${
                    goal.done ? 'line-through opacity-75' : ''
                  }`}
                />
              </label>

              <label htmlFor={`${month.slug}-goal-${goal.number}-steps`} className="flex flex-1 flex-col space-y-1.5">
                <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted">
                  Action steps
                </span>
                <textarea
                  id={`${month.slug}-goal-${goal.number}-steps`}
                  rows={5}
                  value={goal.actionSteps}
                  onChange={(e) => updateGoal(goal.number, 'actionSteps', e.target.value)}
                  placeholder="Break it down into small, gentle steps…"
                  className="w-full flex-1 resize-y rounded-2xl border border-oat/80 bg-paper/95 p-3.5 text-sm leading-relaxed text-ink outline-none transition placeholder:text-ink-muted/65 focus:border-taupe focus:bg-paper"
                />
              </label>

              <div className="space-y-3">
                <label htmlFor={`${month.slug}-goal-${goal.number}-deadline`} className="block space-y-1.5">
                  <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted">
                    Deadline
                  </span>
                  <input
                    id={`${month.slug}-goal-${goal.number}-deadline`}
                    type="date"
                    value={goal.deadline}
                    onChange={(e) => updateGoal(goal.number, 'deadline', e.target.value, true)}
                    className="w-full rounded-xl border border-oat/80 bg-paper/95 px-3 py-2 text-xs text-ink outline-none transition focus:border-taupe focus:bg-paper"
                  />
                </label>

                <label htmlFor={`${month.slug}-goal-${goal.number}-reward`} className="block space-y-1.5">
                  <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted">
                    Reward
                  </span>
                  <input
                    id={`${month.slug}-goal-${goal.number}-reward`}
                    type="text"
                    value={goal.reward}
                    onChange={(e) => updateGoal(goal.number, 'reward', e.target.value)}
                    placeholder="A small celebration…"
                    className="w-full rounded-xl border border-oat/80 bg-paper/95 px-3 py-2 text-xs text-ink outline-none transition placeholder:text-ink-muted/65 focus:border-taupe focus:bg-paper"
                  />
                </label>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
