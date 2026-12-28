import { useState } from 'react'
import { WEEKS_2027, formatDisplayDate, getWeekData } from '../../../data/calendar2027.ts'
import { usePlannerStorage } from '../../../hooks/usePlannerStorage'
import { NumberInput, PillButton, TplCard, formatNumber, toNum } from '../shared'

export default function StepsWaterTemplate({ slug }) {
  const [data, setData] = usePlannerStorage(`template-${slug}`, {})
  const [weekNumber, setWeekNumber] = useState(1)
  const week = getWeekData(weekNumber) ?? WEEKS_2027[0]

  const updateDay = (dateISO, field, value) => {
    setData((prev) => ({
      ...(prev ?? {}),
      [dateISO]: {
        ...(prev?.[dateISO] ?? {}),
        [field]: value,
      },
    }))
  }

  const totalSteps = week.days.reduce((s, d) => s + toNum(data?.[d.date]?.steps), 0)
  const totalWater = week.days.reduce((s, d) => s + toNum(data?.[d.date]?.water), 0)
  const avgSteps = Math.round(totalSteps / 7)

  return (
    <TplCard
      title={`Week ${week.weekNumber} · ${formatDisplayDate(week.startDate)} - ${formatDisplayDate(week.endDate)}`}
      subtitle="Track daily steps and water intake (glasses). Navigate freely across all 53 weeks of 2027."
      action={
        <div className="flex items-center gap-2">
          <PillButton
            tone="bg-sand/80 hover:bg-sand"
            onClick={() => setWeekNumber((w) => Math.max(1, w - 1))}
          >
            ◀ Prev
          </PillButton>
          <span className="min-w-[44px] text-center text-xs font-medium text-ink">W{week.weekNumber}</span>
          <PillButton
            tone="bg-sand/80 hover:bg-sand"
            onClick={() => setWeekNumber((w) => Math.min(WEEKS_2027.length, w + 1))}
          >
            Next ▶
          </PillButton>
        </div>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px] text-left text-xs">
          <thead>
            <tr className="border-b border-oat/70 text-[10px] font-medium uppercase tracking-[0.12em] text-ink-muted">
              <th className="pb-2 pr-2">Day</th>
              <th className="w-36 pb-2 pr-2">Date</th>
              <th className="w-40 pb-2 px-1 text-right">Steps</th>
              <th className="w-40 pb-2 pl-1 text-right">Water (glasses)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-oat/45">
            {week.days.map((d) => {
              const entry = data?.[d.date] ?? {}
              return (
                <tr key={d.date} className={d.isoWeekday >= 6 ? 'bg-blush/15' : ''}>
                  <td className="py-2 pr-2 font-serif text-lg text-ink">{d.dayName}</td>
                  <td className="py-2 pr-2 text-ink-soft">{formatDisplayDate(d.date)}</td>
                  <td className="py-2 px-1">
                    <NumberInput
                      step="1"
                      value={entry.steps ?? ''}
                      onChange={(e) => updateDay(d.date, 'steps', e.target.value)}
                      ariaLabel={`Steps for ${d.date}`}
                      placeholder="0"
                      className="w-full"
                    />
                  </td>
                  <td className="py-2 pl-1">
                    <NumberInput
                      step="1"
                      value={entry.water ?? ''}
                      onChange={(e) => updateDay(d.date, 'water', e.target.value)}
                      ariaLabel={`Water for ${d.date}`}
                      placeholder="0"
                      className="w-full"
                    />
                  </td>
                </tr>
              )
            })}
          </tbody>
          <tfoot>
            <tr className="border-t border-oat/80 font-medium text-ink">
              <td colSpan={2} className="pt-3 text-[11px] uppercase tracking-[0.12em] text-ink-muted">
                Weekly total (avg {formatNumber(avgSteps, 0)} steps/day)
              </td>
              <td className="pt-3 px-1 text-right tabular-nums text-sage-deep">
                {formatNumber(totalSteps, 0)}
              </td>
              <td className="pt-3 pl-1 text-right tabular-nums text-[#5c7c93]">
                {formatNumber(totalWater, 0)} glasses
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </TplCard>
  )
}
