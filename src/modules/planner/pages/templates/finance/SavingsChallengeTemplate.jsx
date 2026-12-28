import { usePlannerStorage } from '../../../hooks/usePlannerStorage'
import { NumberInput, PillButton, TplCard, formatNumber, toNum } from '../shared'

const INITIAL_CHALLENGE = {
  amountPerCircle: '10',
  checked: {},
}

export default function SavingsChallengeTemplate({ slug }) {
  const [data, setData] = usePlannerStorage(`template-${slug}`, INITIAL_CHALLENGE)
  const unit = toNum(data?.amountPerCircle)
  const checkedMap = data?.checked ?? {}
  const completedCount = Object.values(checkedMap).filter(Boolean).length
  const totalSaved = completedCount * unit
  const totalGoal = 100 * unit
  const pct = Math.round((completedCount / 100) * 100)

  const toggleCircle = (num) => {
    setData(
      (prev) => {
        const next = { ...(prev?.checked ?? {}) }
        if (next[num]) delete next[num]
        else next[num] = true
        return { ...prev, checked: next }
      },
      { immediate: true },
    )
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-4">
        <TplCard tone="bg-butter/30" className="md:col-span-2">
          <label htmlFor="circle-value" className="block space-y-1.5">
            <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-ink-muted">
              Value per circle
            </span>
            <input
              id="circle-value"
              type="number"
              step="0.01"
              min="0"
              inputMode="decimal"
              value={data?.amountPerCircle ?? ''}
              onChange={(e) => setData((prev) => ({ ...prev, amountPerCircle: e.target.value }))}
              aria-label="Value per circle"
              placeholder="e.g. 10 or 50000"
              className="w-full rounded-2xl border border-oat/80 bg-paper px-4 py-2.5 text-left font-serif text-2xl tabular-nums text-ink outline-none transition placeholder:text-ink-muted/60 focus:border-taupe"
            />
          </label>
        </TplCard>

        <TplCard tone="bg-sage/35">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-ink-muted">Total saved</p>
          <p data-testid="challenge-total" className="mt-2 font-serif text-3xl tabular-nums text-sage-deep">
            {formatNumber(totalSaved, unit % 1 === 0 ? 0 : 2)}
          </p>
          <p className="mt-0.5 text-xs text-ink-soft">
            {completedCount} / 100 circles ({pct}%)
          </p>
        </TplCard>

        <TplCard tone="bg-paper">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-ink-muted">Full challenge goal</p>
          <p className="mt-2 font-serif text-3xl tabular-nums text-ink">
            {formatNumber(totalGoal, unit % 1 === 0 ? 0 : 2)}
          </p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-sand">
            <div className="h-full rounded-full bg-sage-deep/75 transition-all duration-300" style={{ width: `${pct}%` }} />
          </div>
        </TplCard>
      </div>

      <TplCard
        title="100-circle grid"
        subtitle="Click any numbered circle to mark it saved. Progress updates automatically."
        action={
          completedCount > 0 && (
            <PillButton
              tone="bg-sand/80 hover:bg-blush/60"
              onClick={() => setData((prev) => ({ ...prev, checked: {} }), { immediate: true })}
            >
              Reset all
            </PillButton>
          )
        }
      >
        <div className="grid grid-cols-5 gap-2.5 sm:grid-cols-10">
          {Array.from({ length: 100 }, (_, i) => {
            const num = i + 1
            const active = Boolean(checkedMap[num])
            return (
              <button
                key={num}
                type="button"
                aria-pressed={active}
                aria-label={`Savings circle ${num} (${active ? 'saved' : 'not saved'})`}
                onClick={() => toggleCircle(num)}
                className={`flex aspect-square items-center justify-center rounded-full border text-xs font-medium tabular-nums transition ${
                  active
                    ? 'border-sage-deep bg-sage-deep text-paper shadow-[0_1px_4px_rgba(62,55,49,0.12)]'
                    : 'border-oat bg-cream/80 text-ink-soft hover:border-sage-deep/70 hover:bg-sage/45 hover:text-ink'
                }`}
              >
                {num}
              </button>
            )
          })}
        </div>
      </TplCard>
    </div>
  )
}
