import { usePlannerStorage } from '../../../hooks/usePlannerStorage'
import { ChecklistBlock } from '../shared'

const FREQUENCIES = [
  { key: 'daily', label: 'Daily', tone: 'bg-sage/20' },
  { key: 'weekly', label: 'Weekly', tone: 'bg-mist/25' },
  { key: 'monthly', label: 'Monthly', tone: 'bg-butter/25' },
]

const AREAS = [
  { key: 'kitchen', label: 'Kitchen' },
  { key: 'bathroom', label: 'Bathroom' },
  { key: 'seasonal', label: 'Seasonal' },
]

export default function CleaningScheduleTemplate({ slug }) {
  const [data, setData] = usePlannerStorage(`template-${slug}`, {})

  const updateCell = (freq, area, items, immediate) => {
    setData(
      (prev) => ({
        ...(prev ?? {}),
        [`${freq}-${area}`]: items,
      }),
      { immediate },
    )
  }

  return (
    <div className="space-y-6">
      {FREQUENCIES.map((freq) => (
        <section key={freq.key} className="space-y-3">
          <h2 className="font-serif text-2xl font-normal text-ink">{freq.label}</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {AREAS.map((area) => {
              const id = `${freq.key}-${area.key}`
              return (
                <ChecklistBlock
                  key={id}
                  title={area.label}
                  tone={freq.tone}
                  items={data?.[id] ?? []}
                  onChange={(items, imm) => updateCell(freq.key, area.key, items, imm)}
                  placeholder={`Add ${freq.label.toLowerCase()} ${area.label.toLowerCase()} task…`}
                />
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}
