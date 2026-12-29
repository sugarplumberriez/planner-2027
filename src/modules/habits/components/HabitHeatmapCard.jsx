const WEEKDAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

export default function HabitHeatmapCard({
  analytics,
  accentColor = '#627a5d',
  badge = null,
  footerLink = null,
}) {
  const {
    name,
    currentStreak,
    isPreviewStreak,
    longestStreak,
    completionRate,
    checkedCount,
    denominator,
    isBefore2027,
    bestMonth,
    needsWorkMonth,
    heatmapGroups,
  } = analytics

  return (
    <article
      data-habit-card={analytics.id}
      className="rounded-3xl border border-oat/80 bg-paper p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)] sm:p-6"
    >
      {/* Header row */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className="h-3 w-3 shrink-0 rounded-full"
            style={{ backgroundColor: accentColor }}
            aria-hidden="true"
          />
          <h2 className="font-serif text-2xl font-normal text-ink sm:text-3xl">
            {name || 'Untitled habit'}
          </h2>
          {badge && (
            <span className="rounded-full bg-sand/75 px-2.5 py-0.5 text-[10px] font-medium text-ink-soft">
              {badge}
            </span>
          )}
        </div>

        {/* Best & Needs work badges */}
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          {bestMonth && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sage/60 px-3 py-1 font-medium text-sage-deep">
              <span>Best:</span>
              <span>
                {bestMonth.short} ({bestMonth.rate}%)
              </span>
            </span>
          )}
          {needsWorkMonth && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blush/55 px-3 py-1 font-medium text-blush-deep">
              <span>Needs focus:</span>
              <span>
                {needsWorkMonth.short} ({needsWorkMonth.rate}%)
              </span>
            </span>
          )}
          {footerLink}
        </div>
      </div>

      {/* GitHub-style 365-day heatmap grouped by month, columns = weeks */}
      <div className="overflow-x-auto pb-2">
        <div className="inline-flex items-start gap-2">
          {/* Weekday rail */}
          <div className="mt-5 flex flex-col gap-[3px] pr-0.5 text-[9px] font-medium text-ink-muted">
            {WEEKDAY_LABELS.map((lbl, idx) => (
              <span key={idx} className="flex h-[10px] w-3 items-center justify-center">
                {idx % 2 === 0 ? lbl : ''}
              </span>
            ))}
          </div>

          {heatmapGroups.map((group) => (
            <div key={group.slug} className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-1 text-[10px]">
                <span className="font-medium text-ink-soft">{group.short}</span>
              </div>
              <div className="flex gap-[3px]">
                {group.columns.map((col, colIdx) => (
                  <div key={`${group.slug}-c-${colIdx}`} className="flex flex-col gap-[3px]">
                    {col.map((cell, rowIdx) => {
                      if (!cell) {
                        return (
                          <span
                            key={`empty-${colIdx}-${rowIdx}`}
                            className="h-[10px] w-[10px] rounded-[2.5px] bg-transparent"
                            aria-hidden="true"
                          />
                        )
                      }
                      return (
                        <span
                          key={cell.date}
                          data-heatmap-cell={cell.date}
                          data-checked={cell.checked ? 'true' : 'false'}
                          title={`${cell.dayName}, ${cell.day} ${cell.monthName} 2027 — ${
                            cell.checked ? 'Completed' : 'Not completed'
                          }`}
                          className={`h-[10px] w-[10px] rounded-[2.5px] transition-transform hover:scale-125 ${
                            cell.checked ? '' : 'border border-oat/70 bg-cream'
                          }`}
                          style={cell.checked ? { backgroundColor: accentColor } : undefined}
                        />
                      )
                    })}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Legend & 3 stat numbers */}
      <div className="mt-4 grid gap-3 border-t border-oat/60 pt-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-oat/70 bg-cream/65 px-4 py-3">
          <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-ink-muted">
            Current streak
          </p>
          <p
            data-testid={`streak-${analytics.id}`}
            className="mt-1 font-serif text-3xl tabular-nums text-ink"
          >
            {currentStreak}{' '}
            <span className="text-base font-normal text-ink-soft">
              {currentStreak === 1 ? 'day' : 'days'}
            </span>
          </p>
          {isPreviewStreak && (
            <p className="mt-0.5 text-[10px] italic text-ink-muted">
              Latest 2027 logged streak
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-oat/70 bg-cream/65 px-4 py-3">
          <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-ink-muted">
            Longest streak
          </p>
          <p
            data-testid={`longest-${analytics.id}`}
            className="mt-1 font-serif text-3xl tabular-nums text-ink"
          >
            {longestStreak}{' '}
            <span className="text-base font-normal text-ink-soft">
              {longestStreak === 1 ? 'day' : 'days'}
            </span>
          </p>
        </div>

        <div className="rounded-2xl border border-oat/70 bg-cream/65 px-4 py-3">
          <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-ink-muted">
            Completion rate
          </p>
          <p
            data-testid={`rate-${analytics.id}`}
            className="mt-1 font-serif text-3xl tabular-nums text-ink"
          >
            {completionRate}%
            <span className="ml-2 text-xs font-normal text-ink-soft">
              ({checkedCount}/{denominator} {isBefore2027 ? 'days of 2027' : 'days elapsed'})
            </span>
          </p>
        </div>
      </div>
    </article>
  )
}
