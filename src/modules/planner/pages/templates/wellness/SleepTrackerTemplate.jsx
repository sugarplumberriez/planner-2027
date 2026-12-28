import { useState } from 'react'
import { MONTHS_2027 } from '../../../data/calendar2027.ts'
import { usePlannerStorage } from '../../../hooks/usePlannerStorage'
import { TextInput, TplCard } from '../shared'

function computeSleepHours(bedTime, wakeTime) {
  if (!bedTime || !wakeTime) return null
  const [bh, bm] = bedTime.split(':').map(Number)
  const [wh, wm] = wakeTime.split(':').map(Number)
  if (![bh, bm, wh, wm].every(Number.isFinite)) return null
  let diffMins = wh * 60 + wm - (bh * 60 + bm)
  if (diffMins < 0) diffMins += 24 * 60
  return diffMins / 60
}

export default function SleepTrackerTemplate({ slug }) {
  const [allData, setAllData] = usePlannerStorage(`template-${slug}`, {})
  const [monthSlug, setMonthSlug] = useState('jan')

  const monthObj = MONTHS_2027.find((m) => m.slug === monthSlug) ?? MONTHS_2027[0]
  const monthRows = allData?.[monthSlug] ?? {}

  const updateRow = (day, field, value, immediate = false) => {
    setAllData(
      (prev) => ({
        ...(prev ?? {}),
        [monthSlug]: {
          ...(prev?.[monthSlug] ?? {}),
          [day]: {
            ...(prev?.[monthSlug]?.[day] ?? {}),
            [field]: value,
          },
        },
      }),
      { immediate },
    )
  }

  const loggedHours = Array.from({ length: 31 }, (_, i) => {
    const r = monthRows[i + 1]
    return computeSleepHours(r?.bed, r?.wake)
  }).filter((h) => h !== null)
  const avgHours = loggedHours.length > 0 ? loggedHours.reduce((a, b) => a + b, 0) / loggedHours.length : null

  return (
    <TplCard
      title={`${monthObj.name} sleep log`}
      subtitle={
        avgHours !== null
          ? `Average sleep logged: ${avgHours.toFixed(1)} hrs (${loggedHours.length} nights). Hours calculate automatically including overnight bedtimes.`
          : '31 rows per month. Hours calculate automatically from bed time and wake time.'
      }
      action={
        <select
          value={monthSlug}
          onChange={(e) => setMonthSlug(e.target.value)}
          aria-label="Select month"
          className="rounded-full border border-oat bg-cream px-3.5 py-1.5 text-xs font-medium text-ink outline-none focus:border-taupe"
        >
          {MONTHS_2027.map((m) => (
            <option key={m.slug} value={m.slug}>{m.name}</option>
          ))}
        </select>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-xs">
          <thead>
            <tr className="border-b border-oat/70 text-[10px] font-medium uppercase tracking-[0.12em] text-ink-muted">
              <th className="w-12 pb-2 pr-2">Day</th>
              <th className="w-32 pb-2 px-1">Bed time</th>
              <th className="w-32 pb-2 px-1">Wake time</th>
              <th className="w-24 pb-2 px-2 text-right">Hours</th>
              <th className="w-28 pb-2 px-1">Quality</th>
              <th className="pb-2 pl-1">Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-oat/40">
            {Array.from({ length: 31 }, (_, i) => {
              const day = i + 1
              const row = monthRows[day] ?? {}
              const hours = computeSleepHours(row.bed, row.wake)
              const inactive = day > monthObj.daysCount
              return (
                <tr key={day} className={inactive ? 'opacity-40' : ''}>
                  <td className="py-1 pr-2 font-medium tabular-nums text-ink-muted">
                    {String(day).padStart(2, '0')}
                  </td>
                  <td className="py-1 px-1">
                    <input
                      type="time"
                      value={row.bed ?? ''}
                      onChange={(e) => updateRow(day, 'bed', e.target.value, true)}
                      aria-label={`Day ${day} bed time`}
                      className="w-full rounded-lg border border-oat/70 bg-cream/65 px-2 py-1 text-xs text-ink outline-none focus:border-taupe focus:bg-paper"
                    />
                  </td>
                  <td className="py-1 px-1">
                    <input
                      type="time"
                      value={row.wake ?? ''}
                      onChange={(e) => updateRow(day, 'wake', e.target.value, true)}
                      aria-label={`Day ${day} wake time`}
                      className="w-full rounded-lg border border-oat/70 bg-cream/65 px-2 py-1 text-xs text-ink outline-none focus:border-taupe focus:bg-paper"
                    />
                  </td>
                  <td
                    data-testid={`sleep-day-${day}-hours`}
                    className="py-1 px-2 text-right font-medium tabular-nums text-ink-soft"
                  >
                    {hours !== null ? `${hours.toFixed(1)}h` : '—'}
                  </td>
                  <td className="py-1 px-1">
                    <select
                      value={row.quality ?? ''}
                      onChange={(e) => updateRow(day, 'quality', e.target.value, true)}
                      aria-label={`Day ${day} quality`}
                      className="w-full rounded-lg border border-oat/70 bg-cream/65 px-2 py-1 text-xs text-ink outline-none focus:border-taupe focus:bg-paper"
                    >
                      <option value="">—</option>
                      <option value="1">1 · Poor</option>
                      <option value="2">2 · Fair</option>
                      <option value="3">3 · Okay</option>
                      <option value="4">4 · Good</option>
                      <option value="5">5 · Great</option>
                    </select>
                  </td>
                  <td className="py-1 pl-1">
                    <TextInput
                      value={row.notes ?? ''}
                      onChange={(e) => updateRow(day, 'notes', e.target.value)}
                      ariaLabel={`Day ${day} notes`}
                      placeholder="Dreams, energy…"
                      className="w-full py-1"
                    />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </TplCard>
  )
}
