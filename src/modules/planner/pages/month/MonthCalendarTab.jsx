import { Link, useOutletContext } from 'react-router-dom'
import { PlaceholderCard } from '../../components/PageShell'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export default function MonthCalendarTab() {
  const { month } = useOutletContext()

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
      <PlaceholderCard
        title={`${month.name} Calendar`}
        description="Monday–Sunday grid with week numbers (W1–W53). Click any week badge to open its weekly page, or any date to open its daily page."
        note="Event markers and quick notes per cell will be added in a later phase."
      >
        <div className="overflow-x-auto">
          <div className="min-w-[540px] space-y-2">
            <div className="grid grid-cols-[56px_repeat(7,1fr)] gap-2 text-center text-[11px] font-medium uppercase tracking-[0.12em] text-ink-muted">
              <span>Week</span>
              {WEEKDAYS.map((day) => (
                <span key={day}>{day}</span>
              ))}
            </div>

            {month.weeks.map((week) => (
              <div
                key={`${month.slug}-row-${week.weekNumber}`}
                className="grid grid-cols-[56px_repeat(7,1fr)] gap-2"
              >
                <Link
                  to={`/planner/week/${week.weekNumber}`}
                  className="flex items-center justify-center rounded-2xl bg-sage/50 text-xs font-medium text-ink-soft transition hover:bg-sage hover:text-ink"
                  title={`Open Week ${week.weekNumber} (${week.isoLabel})`}
                >
                  W{week.weekNumber}
                </Link>

                {week.cells.map((cell) => {
                  if (!cell.inCurrentMonth) {
                    return (
                      <div
                        key={cell.date}
                        className="flex h-16 items-start justify-end rounded-2xl border border-dashed border-oat/60 bg-cream/40 p-2 text-xs text-ink-muted/45"
                      >
                        {cell.day}
                      </div>
                    )
                  }

                  return (
                    <Link
                      key={cell.date}
                      to={`/planner/day/${cell.date}`}
                      className="flex h-16 flex-col justify-between rounded-2xl border border-oat/80 bg-cream p-2 transition hover:border-taupe/70 hover:bg-blush/35"
                    >
                      <span className="self-end text-xs font-medium text-ink">{cell.day}</span>
                      <span className="whitespace-nowrap text-[10px] text-ink-muted">Open →</span>
                    </Link>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </PlaceholderCard>

      <div className="space-y-4">
        <PlaceholderCard
          title="My intention"
          description={`Default intention: “${month.intention}”`}
          note="Editable input and auto-save coming soon."
          tone="bg-butter/35"
        />
        <PlaceholderCard
          title="Notes"
          description={`Freeform notes for ${month.name} 2027.`}
          note="Textarea and auto-save coming soon."
        />
      </div>
    </div>
  )
}
