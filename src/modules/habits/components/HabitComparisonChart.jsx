import { MONTHS_2027 } from '../../planner/data/calendar2027.ts'
import { CHART_PALETTE } from '../utils/habitAnalytics'

export default function HabitComparisonChart({ analyticsList }) {
  if (!analyticsList || analyticsList.length === 0) return null

  return (
    <section className="rounded-3xl border border-oat/80 bg-paper p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)] sm:p-6">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-serif text-2xl font-normal text-ink">
            Monthly completion comparison
          </h2>
          <p className="mt-0.5 text-xs text-ink-soft">
            Compare consistency (%) across all tracked habits from January through December 2027.
          </p>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          {analyticsList.map((item, idx) => (
            <span key={item.id} className="inline-flex items-center gap-1.5 text-ink-soft">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: CHART_PALETTE[idx % CHART_PALETTE.length] }}
              />
              {item.name || 'Untitled habit'}
            </span>
          ))}
        </div>
      </div>

      {/* Responsive grouped bar chart */}
      <div className="overflow-x-auto pb-2">
        <div className="min-w-[640px]">
          {/* Horizontal gridlines + bars */}
          <div className="relative h-48 border-b border-oat">
            {[100, 75, 50, 25].map((pct) => (
              <div
                key={pct}
                className="pointer-events-none absolute inset-x-0 flex items-center border-t border-dashed border-oat/60"
                style={{ bottom: `${pct}%` }}
              >
                <span className="-mt-4 bg-paper pr-1.5 text-[9px] tabular-nums text-ink-muted">
                  {pct}%
                </span>
              </div>
            ))}

            <div className="relative z-10 grid h-full grid-cols-12 items-end gap-2 pl-7">
              {MONTHS_2027.map((month, mIdx) => (
                <div
                  key={month.slug}
                  className="flex h-full items-end justify-center gap-1 px-0.5"
                >
                  {analyticsList.map((item, hIdx) => {
                    const monthStat = item.monthly[mIdx]
                    const heightPct = monthStat?.rate ?? 0
                    return (
                      <div
                        key={item.id}
                        title={`${item.name || 'Habit'} · ${month.name}: ${monthStat.done}/${monthStat.total} (${heightPct}%)`}
                        className="w-full max-w-[14px] rounded-t-md transition-all duration-300"
                        style={{
                          height: heightPct > 0 ? `${Math.max(4, heightPct)}%` : '2px',
                          backgroundColor:
                            heightPct > 0
                              ? CHART_PALETTE[hIdx % CHART_PALETTE.length]
                              : '#e6ddd0',
                          opacity: heightPct > 0 ? 0.92 : 0.55,
                        }}
                      />
                    )
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Month x-axis labels */}
          <div className="mt-2 grid grid-cols-12 gap-2 pl-7 text-center text-[10px] font-medium uppercase tracking-[0.08em] text-ink-muted">
            {MONTHS_2027.map((month) => (
              <span key={month.slug}>{month.short}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
