import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatCompactMoney, formatMoney } from '../utils/aggregateYear.ts'

function BudgetTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const item = payload[0]?.payload
  const diff = (item?.budget ?? 0) - (item?.spent ?? 0)
  return (
    <div className="rounded-2xl border border-oat bg-paper px-3.5 py-2.5 text-xs shadow-[0_8px_24px_rgba(62,55,49,0.12)]">
      <p className="font-medium text-ink">{item?.category}</p>
      <p className="mt-1 tabular-nums text-ink-soft">
        Budget: <strong className="text-ink">{formatMoney(item?.budget ?? 0)}</strong>
      </p>
      <p className="tabular-nums text-ink-soft">
        Spent:{' '}
        <strong className={item?.overBudget ? 'text-[#b4322b]' : 'text-sage-deep'}>
          {formatMoney(item?.spent ?? 0)}
        </strong>
      </p>
      <p
        className={`mt-1 border-t border-oat/60 pt-1 text-[11px] font-medium tabular-nums ${
          item?.overBudget ? 'text-[#b4322b]' : 'text-sage-deep'
        }`}
      >
        {item?.overBudget
          ? `Over budget by ${formatMoney(Math.abs(diff))}`
          : item?.budget > 0
            ? `${formatMoney(diff)} under budget`
            : 'No budget set'}
      </p>
    </div>
  )
}

export default function SpendingVsBudgetChart({ categories, scopeLabel }) {
  const activeRows = categories.filter((c) => c.budget > 0 || c.spent > 0)
  const overBudgetCount = activeRows.filter((c) => c.overBudget).length
  const chartHeight = Math.max(260, activeRows.length * 44)

  return (
    <section className="rounded-3xl border border-oat/80 bg-paper p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)] sm:p-6">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-normal text-ink">
            Spending vs budget by category
          </h2>
          <p className="mt-0.5 text-xs text-ink-soft">
            Compare planned budget against actual spent · {scopeLabel}. Over-budget categories highlight in soft red.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] text-ink-soft">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#dcd2c3]" />
            Budget
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#6e8c68]" />
            Spent (on track)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#c9625a]" />
            Spent (over budget)
          </span>
          {overBudgetCount > 0 && (
            <span className="rounded-full bg-[#fde4e2] px-2.5 py-0.5 font-semibold text-[#b4322b]">
              {overBudgetCount} over budget
            </span>
          )}
        </div>
      </div>

      {activeRows.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-oat bg-cream/60 py-12 text-center text-xs italic text-ink-muted">
          No budget or spending figures recorded for {scopeLabel.toLowerCase()}.
        </p>
      ) : (
        <div className="w-full" style={{ height: `${chartHeight}px` }}>
          <ResponsiveContainer width="100%" height={chartHeight} minWidth={0}>
            <BarChart
              data={activeRows}
              layout="vertical"
              margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
              barGap={4}
            >
              <CartesianGrid stroke="#e6ddd0" strokeDasharray="3 3" horizontal={false} />
              <XAxis
                type="number"
                axisLine={{ stroke: '#e6ddd0' }}
                tickLine={false}
                tickFormatter={formatCompactMoney}
                tick={{ fill: '#9a8f84', fontSize: 11 }}
              />
              <YAxis
                type="category"
                dataKey="category"
                width={96}
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#3e3731', fontSize: 11, fontWeight: 500 }}
              />
              <Tooltip content={<BudgetTooltip />} cursor={{ fill: '#f3ede2', opacity: 0.45 }} />
              <Bar
                dataKey="budget"
                name="Budget"
                fill="#dcd2c3"
                radius={[0, 6, 6, 0]}
                barSize={12}
                isAnimationActive={false}
              />
              <Bar
                dataKey="spent"
                name="Spent"
                radius={[0, 6, 6, 0]}
                barSize={12}
                isAnimationActive={false}
              >
                {activeRows.map((entry) => (
                  <Cell
                    key={entry.category}
                    fill={entry.overBudget ? '#c9625a' : '#6e8c68'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  )
}
