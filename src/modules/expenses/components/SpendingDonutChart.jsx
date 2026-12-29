import { useState } from 'react'
import { Cell, Pie, PieChart, Tooltip } from 'recharts'
import { formatMoney } from '../utils/aggregateYear.ts'

const DONUT_SIZE = 264

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const item = payload[0].payload
  return (
    <div className="rounded-2xl border border-oat bg-paper px-3.5 py-2.5 text-xs shadow-[0_8px_24px_rgba(62,55,49,0.12)]">
      <div className="flex items-center gap-2 font-medium text-ink">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: item.color }}
        />
        <span>{item.category}</span>
      </div>
      <p className="mt-1 tabular-nums text-ink-soft">
        {formatMoney(item.spent)} <span className="text-ink-muted">({item.pct}%)</span>
      </p>
    </div>
  )
}

export default function SpendingDonutChart({ categories, totalSpending, scopeLabel }) {
  const [activeIndex, setActiveIndex] = useState(null)

  const sortedNonZero = [...categories]
    .filter((c) => c.spent > 0)
    .sort((a, b) => b.spent - a.spent)

  return (
    <section className="rounded-3xl border border-oat/80 bg-paper p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)] sm:p-6">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="font-serif text-2xl font-normal text-ink">Spending by category</h2>
          <p className="mt-0.5 text-xs text-ink-soft">
            Proportion across all 14 categories · {scopeLabel}
          </p>
        </div>
        <span className="rounded-full bg-sand/75 px-3 py-1 text-[11px] font-medium tabular-nums text-ink-soft">
          Total {formatMoney(totalSpending)}
        </span>
      </div>

      {sortedNonZero.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-oat bg-cream/60 py-14 text-center text-xs italic text-ink-muted">
          No category spending recorded for {scopeLabel.toLowerCase()}.
        </p>
      ) : (
        <div className="grid items-center gap-6 lg:grid-cols-[280px_1fr]">
          {/* Donut chart — fixed exact square so center label is pixel-aligned */}
          <div
            className="relative mx-auto flex items-center justify-center"
            style={{ width: DONUT_SIZE, height: DONUT_SIZE }}
          >
            <PieChart width={DONUT_SIZE} height={DONUT_SIZE}>
              <Pie
                data={sortedNonZero}
                dataKey="spent"
                nameKey="category"
                cx={DONUT_SIZE / 2}
                cy={DONUT_SIZE / 2}
                innerRadius={74}
                outerRadius={114}
                paddingAngle={2}
                stroke="#fffdf9"
                strokeWidth={2}
                isAnimationActive={false}
                onMouseEnter={(_, idx) => setActiveIndex(idx)}
                onMouseLeave={() => setActiveIndex(null)}
              >
                {sortedNonZero.map((entry, idx) => (
                  <Cell
                    key={entry.category}
                    fill={entry.color}
                    opacity={activeIndex === null || activeIndex === idx ? 1 : 0.38}
                    stroke={activeIndex === idx ? '#3e3731' : '#fffdf9'}
                    strokeWidth={activeIndex === idx ? 2.2 : 2}
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>

            {/* Center label */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="max-w-[120px] truncate text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">
                {activeIndex !== null ? sortedNonZero[activeIndex]?.category : 'Spent'}
              </span>
              <span className="mt-0.5 font-serif text-2xl tabular-nums text-ink">
                {activeIndex !== null
                  ? `${sortedNonZero[activeIndex]?.pct}%`
                  : formatMoney(totalSpending, 0)}
              </span>
            </div>
          </div>

          {/* Side legend sorted largest -> smallest */}
          <div className="grid gap-1.5 sm:grid-cols-2">
            {sortedNonZero.map((entry, idx) => {
              const highlighted = activeIndex === idx
              return (
                <div
                  key={entry.category}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseLeave={() => setActiveIndex(null)}
                  className={`flex items-center justify-between gap-2 rounded-2xl border px-3 py-2 text-xs transition ${
                    highlighted
                      ? 'border-taupe bg-sand/65'
                      : 'border-oat/60 bg-cream/55 hover:border-taupe/70'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: entry.color }}
                    />
                    <span className="truncate font-medium text-ink">{entry.category}</span>
                  </span>
                  <span className="shrink-0 text-right tabular-nums">
                    <span className="text-ink-soft">{formatMoney(entry.spent)}</span>
                    <span className="ml-1.5 text-[10px] text-ink-muted">{entry.pct}%</span>
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </section>
  )
}
