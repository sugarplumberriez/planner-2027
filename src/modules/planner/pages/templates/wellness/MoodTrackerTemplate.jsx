import { useState } from 'react'
import { MONTHS_2027 } from '../../../data/calendar2027.ts'
import { usePlannerStorage } from '../../../hooks/usePlannerStorage'
import { TplCard } from '../shared'

const MOODS = [
  { key: 'great', label: 'Great', bg: 'bg-[#7da175]', ring: 'border-[#5a7c52]', text: 'text-paper' },
  { key: 'good', label: 'Good', bg: 'bg-[#bfd1b8]', ring: 'border-[#7da175]', text: 'text-ink' },
  { key: 'okay', label: 'Okay', bg: 'bg-[#f4e2a8]', ring: 'border-[#c9b062]', text: 'text-ink' },
  { key: 'low', label: 'Low', bg: 'bg-[#c5d7e6]', ring: 'border-[#7e9db5]', text: 'text-ink' },
  { key: 'hard', label: 'Hard', bg: 'bg-[#e6beb9]', ring: 'border-[#ad7770]', text: 'text-ink' },
]

const MOOD_BY_KEY = new Map(MOODS.map((m) => [m.key, m]))

export default function MoodTrackerTemplate({ slug }) {
  const [moods, setMoods] = usePlannerStorage(`template-${slug}`, {})
  const [activeMood, setActiveMood] = useState('great')

  const totalLogged = Object.values(moods ?? {}).filter(Boolean).length

  const toggleDay = (dateISO) => {
    setMoods(
      (prev) => {
        const next = { ...(prev ?? {}) }
        if (next[dateISO] === activeMood) delete next[dateISO]
        else next[dateISO] = activeMood
        return next
      },
      { immediate: true },
    )
  }

  return (
    <div className="space-y-5">
      <TplCard
        title="Pick a mood brush"
        subtitle={`${totalLogged} / 365 days logged. Select a mood color below, then click any day circle (click again with the same mood to clear).`}
        tone="bg-paper"
      >
        <div className="flex flex-wrap gap-2">
          {MOODS.map((mood) => {
            const selected = activeMood === mood.key
            const count = Object.values(moods ?? {}).filter((v) => v === mood.key).length
            return (
              <button
                key={mood.key}
                type="button"
                data-mood={mood.key}
                onClick={() => setActiveMood(mood.key)}
                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                  selected
                    ? `${mood.ring} bg-sand/70 ring-2 ring-ink/15 text-ink`
                    : 'border-oat bg-cream text-ink-soft hover:bg-sand/50'
                }`}
              >
                <span className={`h-3.5 w-3.5 rounded-full border ${mood.bg} ${mood.ring}`} />
                <span>{mood.label}</span>
                <span className="text-[10px] text-ink-muted">({count})</span>
              </button>
            )
          })}
        </div>
      </TplCard>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {MONTHS_2027.map((month) => {
          const monthCount = month.days.filter((d) => moods?.[d.date]).length
          return (
            <div key={month.slug} className="rounded-3xl border border-oat/80 bg-paper p-4 shadow-[0_2px_16px_rgba(62,55,49,0.03)]">
              <div className="mb-3 flex items-baseline justify-between border-b border-oat/60 pb-2">
                <h3 className="font-serif text-xl text-ink">{month.name}</h3>
                <span className="text-[11px] text-ink-muted">
                  {monthCount}/{month.daysCount}
                </span>
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {month.days.map((d) => {
                  const moodKey = moods?.[d.date]
                  const moodObj = moodKey ? MOOD_BY_KEY.get(moodKey) : null
                  return (
                    <button
                      key={d.date}
                      type="button"
                      onClick={() => toggleDay(d.date)}
                      aria-label={`${month.name} ${d.day}, 2027 — ${moodObj ? moodObj.label : 'not logged'}`}
                      title={`${d.dayName}, ${month.name} ${d.day}${moodObj ? ` (${moodObj.label})` : ''}`}
                      className={`flex aspect-square items-center justify-center rounded-full border text-[10px] font-medium transition ${
                        moodObj
                          ? `${moodObj.bg} ${moodObj.ring} ${moodObj.text}`
                          : 'border-oat bg-cream/80 text-ink-muted hover:border-taupe hover:bg-sand/60'
                      }`}
                    >
                      {d.day}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
