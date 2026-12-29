import { useState } from 'react'
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { TREND_COLORS } from '../constants.ts'
import { formatCompactMoney, formatMoney } from '../utils/aggregateYear.ts'

const SERIES = [
  { key: 'income', label: 'Income', color: TREND_COLORS.income },
  { key: 'bills', label: 'Bills', color: TREND_COLORS.bills },
  { key: 'spending', label: 'Spending', color: TREND_COLORS.spending },
  { key: 'savings', label: 'Savings', color: TREND_COLORS.savings },
]

function TrendTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  const point = payload[0]?.payload
  return (
    <div className="rounded-2xl border border-oat bg-paper px-3.5 py-2.5 text-xs shadow-[0_8px_24px_rgba(62,55,49,0.12)]">
      <p className="mb-1.5 font-serif text-base text-ink">{point?.name ?? label} 2027</p>
      <div className="space-y-1">
        {SERIES.map((s) => (
          <div key={s.key} className="flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-1.5 text-ink-soft">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} />
              {s.label}
            </span>
            <span className="font-medium tabular-nums text-ink">{formatMoney(point?.[s.key] ?? 0)}</span>
          </div>
        ))}
        <div className="mt-1 flex items-center justify-between gap-4 border-t border-oat/60 pt-1">
          <span className="font-medium text-ink-soft">Left over</span>
          <span
            className={`font-semibold tabular-nums ${
              (point?.leftOver ?? 0) < 0 ? 'text-[#b4322b]' : 'text-sage-deep'
            }`}
          >
            {formatMoney(point?.leftOver ?? 0)}
          </span>
        </div>
      </div>
    </div>
  )
}

export default function MonthlyTrendChart({ monthlyData }) {
  const [visible, setVisible] = useState({
    income: true,
    bills: true,
    spending: true,
    savings: true,
    leftOver: true,
  })

  const toggleSeries = (key) => {
    setVisible((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  return (
    <section className="rounded-3xl border border-oat/80 bg-paper p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)] sm:p-6">
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="font-serif text-2xl font-normal text-ink">Monthly trend</h2>
          <p className="mt-0.5 text-xs text-ink-soft">
            Income, bills, spending, savings, and net left over across all 12 months. Click legend pills to toggle series.
          </p>
        </div>

        {/* Toggleable legend */}
        <div className="flex flex-wrap items-center gap-1.5">
          {SERIES.map((s) => {
            const on = visible[s.key]
            return (
              <button
                key={s.key}
                type="button"
                aria-pressed={on}
                onClick={() => toggleSeries(s.key)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition ${
                  on
                    ? 'border-oat bg-cream text-ink'
                    : 'border-dashed border-oat/70 bg-transparent text-ink-muted line-through opacity-60'
                }`}
              >
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                {s.label}
              </button>
            )
          })}
          <button
            type="button"
            aria-pressed={visible.leftOver}
            onClick={() => toggleSeries('leftOver')}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition ${
              visible.leftOver
                ? 'border-sage-deep/30 bg-sage/45 text-sage-deep'
                : 'border-dashed border-oat/70 bg-transparent text-ink-muted line-through opacity-60'
            }`}
          >
            <span
              className="h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: TREND_COLORS.leftOverFill, opacity: 0.65 }}
            />
            Left over area
          </button>
        </div>
      </div>

      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height={320} minWidth={0}>
          <ComposedChart data={monthlyData} margin={{ top: 10, right: 16, left: 0, bottom: 4 }}>
            <defs>
              <linearGradient id="leftOverAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={TREND_COLORS.leftOverFill} stopOpacity={0.28} />
                <stop offset="95%" stopColor={TREND_COLORS.leftOverFill} stopOpacity={0.03} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#e6ddd0" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="month"
              axisLine={{ stroke: '#e6ddd0' }}
              tickLine={false}
              tick={{ fill: '#6f655b', fontSize: 11 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tickFormatter={formatCompactMoney}
              tick={{ fill: '#9a8f84', fontSize: 11 }}
              width={52}
            />
            <ReferenceLine y={0} stroke="#b9ada0" strokeWidth={1.5} />
            <Tooltip content={<TrendTooltip />} />

            {visible.leftOver && (
              <Area
                type="monotone"
                dataKey="leftOver"
                fill="url(#leftOverAreaGrad)"
                stroke={TREND_COLORS.leftOverStroke}
                strokeWidth={1.2}
                strokeDasharray="4 4"
                isAnimationActive={false}
              />
            )}
            {visible.income && (
              <Line
                type="monotone"
                dataKey="income"
                stroke={TREND_COLORS.income}
                strokeWidth={2.4}
                dot={{ r: 3.5, fill: '#fffdf9', strokeWidth: 2 }}
                activeDot={{ r: 5 }}
                isAnimationActive={false}
              />
            )}
            {visible.bills && (
              <Line
                type="monotone"
                dataKey="bills"
                stroke={TREND_COLORS.bills}
                strokeWidth={2.2}
                dot={{ r: 3, fill: '#fffdf9', strokeWidth: 2 }}
                activeDot={{ r: 5 }}
                isAnimationActive={false}
              />
            )}
            {visible.spending && (
              <Line
                type="monotone"
                dataKey="spending"
                stroke={TREND_COLORS.spending}
                strokeWidth={2.4}
                dot={{ r: 3.5, fill: '#fffdf9', strokeWidth: 2 }}
                activeDot={{ r: 5 }}
                isAnimationActive={false}
              />
            )}
            {visible.savings && (
              <Line
                type="monotone"
                dataKey="savings"
                stroke={TREND_COLORS.savings}
                strokeWidth={2.2}
                dot={{ r: 3, fill: '#fffdf9', strokeWidth: 2 }}
                activeDot={{ r: 5 }}
                isAnimationActive={false}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}
