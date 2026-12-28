import { usePlannerStorage } from '../../../hooks/usePlannerStorage'
import { NumberInput, TextInput, TplCard, formatNumber, toNum } from '../shared'

const CARD_TONES = ['bg-sage/25', 'bg-mist/30', 'bg-butter/30', 'bg-blush/25', 'bg-lavender/30', 'bg-sand/45']

function createInitialGoals() {
  return Array.from({ length: 6 }, (_, i) => ({
    number: i + 1,
    name: '',
    target: '',
    saved: '',
  }))
}

export default function SavingsGoalsTemplate({ slug }) {
  const [goals, setGoals] = usePlannerStorage(`template-${slug}`, createInitialGoals)
  const list = Array.isArray(goals) && goals.length === 6 ? goals : createInitialGoals()

  const totalTarget = list.reduce((s, g) => s + toNum(g.target), 0)
  const totalSaved = list.reduce((s, g) => s + toNum(g.saved), 0)
  const overallPct = totalTarget > 0 ? Math.min(100, Math.round((totalSaved / totalTarget) * 100)) : 0

  const updateGoal = (number, field, value) => {
    setGoals((prev) => {
      const base = Array.isArray(prev) && prev.length === 6 ? prev : createInitialGoals()
      return base.map((g) => (g.number === number ? { ...g, [field]: value } : g))
    })
  }

  return (
    <div className="space-y-5">
      <TplCard tone="bg-paper">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-ink-muted">Combined progress</p>
            <p className="mt-1 font-serif text-3xl tabular-nums text-ink">
              {formatNumber(totalSaved)} <span className="text-lg text-ink-muted">/ {formatNumber(totalTarget)}</span>
            </p>
          </div>
          <span className="rounded-full bg-sage/70 px-3 py-1 text-xs font-medium text-ink">
            {overallPct}% reached
          </span>
        </div>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-sand">
          <div className="h-full rounded-full bg-sage-deep/75 transition-all duration-300" style={{ width: `${overallPct}%` }} />
        </div>
      </TplCard>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((goal, idx) => {
          const target = toNum(goal.target)
          const saved = toNum(goal.saved)
          const pct = target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 0
          const remaining = Math.max(0, target - saved)

          return (
            <div
              key={goal.number}
              className={`rounded-3xl border border-oat/80 p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)] ${CARD_TONES[idx]}`}
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-ink-muted">
                  Goal {String(goal.number).padStart(2, '0')}
                </span>
                <span
                  data-testid={`savings-goal-${goal.number}-pct`}
                  className="rounded-full bg-paper/90 px-2.5 py-0.5 text-[11px] font-medium text-ink-soft"
                >
                  {pct}%
                </span>
              </div>

              <div className="space-y-3">
                <label className="block space-y-1">
                  <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">Goal name</span>
                  <TextInput
                    value={goal.name}
                    onChange={(e) => updateGoal(goal.number, 'name', e.target.value)}
                    ariaLabel={`Savings goal ${goal.number} name`}
                    placeholder="e.g. Emergency fund, Holiday…"
                    className="w-full bg-paper/95 font-serif text-lg"
                  />
                </label>

                <div className="grid grid-cols-2 gap-2.5">
                  <label className="block space-y-1">
                    <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">Target</span>
                    <NumberInput
                      value={goal.target}
                      onChange={(e) => updateGoal(goal.number, 'target', e.target.value)}
                      ariaLabel={`Savings goal ${goal.number} target`}
                      className="w-full bg-paper/95"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">Saved</span>
                    <NumberInput
                      value={goal.saved}
                      onChange={(e) => updateGoal(goal.number, 'saved', e.target.value)}
                      ariaLabel={`Savings goal ${goal.number} saved`}
                      className="w-full bg-paper/95"
                    />
                  </label>
                </div>

                <div className="space-y-1.5 pt-1">
                  <div className="h-2.5 overflow-hidden rounded-full bg-paper/85">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        pct >= 100 ? 'bg-sage-deep' : 'bg-sage-deep/75'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="text-[11px] tabular-nums text-ink-soft">
                    {pct >= 100 && target > 0 ? 'Goal reached!' : `${formatNumber(remaining)} remaining`}
                  </p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
