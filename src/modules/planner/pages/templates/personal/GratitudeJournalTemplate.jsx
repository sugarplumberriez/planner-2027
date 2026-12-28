import { usePlannerStorage } from '../../../hooks/usePlannerStorage'
import { DAYS_OF_WEEK, PillButton, TplCard } from '../shared'

function createInitial() {
  return {
    days: DAYS_OF_WEEK.reduce((acc, day) => {
      acc[day] = Array(10).fill('')
      return acc
    }, {}),
    weekLoved: Array(10).fill(''),
  }
}

export default function GratitudeJournalTemplate({ slug }) {
  const [data, setData] = usePlannerStorage(`template-${slug}`, createInitial)

  const updateDaySlot = (day, idx, val) => {
    setData((prev) => {
      const base = prev?.days ?? createInitial().days
      const arr = Array.from({ length: 10 }, (_, i) => base?.[day]?.[i] ?? '')
      arr[idx] = val
      return { ...prev, days: { ...base, [day]: arr } }
    })
  }

  const updateLoved = (idx, val) => {
    setData((prev) => {
      const arr = Array.from({ length: 10 }, (_, i) => prev?.weekLoved?.[i] ?? '')
      arr[idx] = val
      return { ...prev, weekLoved: arr }
    })
  }

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <PillButton
          tone="bg-sand/80 hover:bg-blush/60"
          onClick={() => setData(createInitial(), { immediate: true })}
        >
          Clear journal
        </PillButton>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {DAYS_OF_WEEK.map((day) => (
          <div key={day} className="rounded-3xl border border-oat/80 bg-paper p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)]">
            <h2 className="mb-3 border-b border-oat/60 pb-2 font-serif text-xl font-normal text-ink">{day}</h2>
            <div className="space-y-1.5">
              {Array.from({ length: 10 }, (_, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="w-4 shrink-0 text-right text-[10px] tabular-nums text-ink-muted">{idx + 1}.</span>
                  <input
                    type="text"
                    value={data?.days?.[day]?.[idx] ?? ''}
                    onChange={(e) => updateDaySlot(day, idx, e.target.value)}
                    aria-label={`${day} gratitude ${idx + 1}`}
                    placeholder="Grateful for…"
                    className="min-w-0 flex-1 border-b border-oat/70 bg-transparent py-1 text-xs text-ink outline-none placeholder:text-ink-muted/45 focus:border-taupe"
                  />
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* 8th card: This week I loved */}
        <div className="rounded-3xl border border-oat/80 bg-butter/30 p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)]">
          <h2 className="mb-3 border-b border-oat/60 pb-2 font-serif text-xl font-normal text-ink">
            This week I loved
          </h2>
          <div className="space-y-1.5">
            {Array.from({ length: 10 }, (_, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span className="w-4 shrink-0 text-right text-[10px] tabular-nums text-ink-muted">{idx + 1}.</span>
                <input
                  type="text"
                  value={data?.weekLoved?.[idx] ?? ''}
                  onChange={(e) => updateLoved(idx, e.target.value)}
                  aria-label={`This week I loved ${idx + 1}`}
                  placeholder="A moment I loved…"
                  className="min-w-0 flex-1 border-b border-oat/70 bg-transparent py-1 text-xs text-ink outline-none placeholder:text-ink-muted/50 focus:border-taupe"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
