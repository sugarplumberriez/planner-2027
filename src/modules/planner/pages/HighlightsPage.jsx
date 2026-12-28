import PageShell, { SaveBadge } from '../components/PageShell'
import { MONTHS_2027 } from '../data/calendar2027'
import { usePlannerStorage } from '../hooks/usePlannerStorage'

const CARD_TONES = [
  'bg-paper',
  'bg-blush/25',
  'bg-sage/25',
  'bg-mist/25',
  'bg-butter/25',
  'bg-lavender/25',
]

function createInitialHighlights() {
  return MONTHS_2027.reduce((acc, m) => {
    acc[m.slug] = ''
    return acc
  }, {})
}

export default function HighlightsPage() {
  const [highlights, setHighlights, { saveState }] = usePlannerStorage(
    'highlights',
    createInitialHighlights,
  )

  const filledCount = MONTHS_2027.filter((m) => (highlights[m.slug] ?? '').trim().length > 0).length

  const handleChange = (slug, text) => {
    setHighlights((prev) => ({ ...prev, [slug]: text }))
  }

  return (
    <PageShell
      eyebrow="Section 08 · Reflections"
      title="Yearly highlights"
      subtitle="Twelve quiet spaces to capture the best moment from each month of 2027. Every note saves automatically as you write."
      badge={`${filledCount} / 12 captured`}
      accent="bg-butter/75"
      headerRight={<SaveBadge state={saveState} />}
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MONTHS_2027.map((month, idx) => (
          <div
            key={month.slug}
            className={`flex flex-col rounded-3xl border border-oat/80 p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)] ${
              CARD_TONES[idx % CARD_TONES.length]
            }`}
          >
            <div className="mb-3 flex items-baseline justify-between">
              <label
                htmlFor={`highlight-${month.slug}`}
                className="font-serif text-2xl font-normal text-ink"
              >
                {month.name}
              </label>
              <span className="text-[11px] uppercase tracking-[0.12em] text-ink-muted">
                {String(idx + 1).padStart(2, '0')}
              </span>
            </div>
            <textarea
              id={`highlight-${month.slug}`}
              rows={4}
              value={highlights[month.slug] ?? ''}
              onChange={(e) => handleChange(month.slug, e.target.value)}
              placeholder={`Best moment of ${month.name}…`}
              className="w-full flex-1 resize-y rounded-2xl border border-oat/70 bg-paper/90 p-3.5 text-sm leading-relaxed text-ink outline-none transition placeholder:text-ink-muted/65 focus:border-taupe focus:bg-paper"
            />
          </div>
        ))}
      </div>
    </PageShell>
  )
}
