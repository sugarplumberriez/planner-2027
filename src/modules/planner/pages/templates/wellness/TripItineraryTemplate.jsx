import { usePlannerStorage } from '../../../hooks/usePlannerStorage'
import { TextInput, TplCard } from '../shared'

const CARD_TONES = ['bg-mist/25', 'bg-sage/25', 'bg-butter/25', 'bg-blush/25']

function createInitial() {
  return {
    tripTitle: '',
    days: Array.from({ length: 8 }, (_, i) => ({ day: i + 1, label: '', schedule: '' })),
  }
}

export default function TripItineraryTemplate({ slug }) {
  const [data, setData] = usePlannerStorage(`template-${slug}`, createInitial)
  const days = Array.isArray(data?.days) && data.days.length === 8 ? data.days : createInitial().days

  const updateDay = (dayNum, field, value) => {
    setData((prev) => {
      const base = Array.isArray(prev?.days) && prev.days.length === 8 ? prev.days : createInitial().days
      return {
        ...prev,
        days: base.map((d) => (d.day === dayNum ? { ...d, [field]: value } : d)),
      }
    })
  }

  return (
    <div className="space-y-5">
      <TplCard tone="bg-paper">
        <label className="block space-y-1.5">
          <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-ink-muted">Trip title</span>
          <TextInput
            value={data?.tripTitle ?? ''}
            onChange={(e) => setData((prev) => ({ ...prev, tripTitle: e.target.value }))}
            ariaLabel="Trip title"
            placeholder="e.g. Autumn week in Kyoto & Osaka"
            className="w-full font-serif text-2xl"
          />
        </label>
      </TplCard>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {days.map((d, idx) => (
          <div
            key={d.day}
            className={`flex flex-col rounded-3xl border border-oat/80 p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)] ${CARD_TONES[idx % CARD_TONES.length]}`}
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="font-serif text-2xl text-ink">Day {d.day}</span>
              <input
                type="text"
                value={d.label}
                onChange={(e) => updateDay(d.day, 'label', e.target.value)}
                placeholder="City / theme"
                aria-label={`Day ${d.day} label`}
                className="w-28 rounded-lg bg-paper/80 px-2 py-1 text-right text-[11px] text-ink outline-none placeholder:text-ink-muted/60"
              />
            </div>
            <textarea
              rows={7}
              value={d.schedule}
              onChange={(e) => updateDay(d.day, 'schedule', e.target.value)}
              aria-label={`Day ${d.day} schedule`}
              placeholder="Morning, afternoon, dinner & evening plans…"
              className="w-full flex-1 resize-y rounded-2xl border border-oat/75 bg-paper/90 p-3 text-xs leading-relaxed text-ink outline-none placeholder:text-ink-muted/60 focus:border-taupe focus:bg-paper"
            />
          </div>
        ))}
      </div>
    </div>
  )
}
