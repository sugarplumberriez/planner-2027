import PageShell, { SaveBadge } from '../components/PageShell'
import { usePlannerStorage } from '../hooks/usePlannerStorage'

const LIFE_AREAS = [
  { key: 'health', label: 'Health & body', tone: 'bg-sage/30', placeholder: 'Movement, sleep, nourishment, energy…' },
  { key: 'family', label: 'Family & relationships', tone: 'bg-blush/30', placeholder: 'Quality time, boundaries, staying close…' },
  { key: 'work', label: 'Work & study', tone: 'bg-mist/35', placeholder: 'Projects, skills, focus, milestones…' },
  { key: 'money', label: 'Money', tone: 'bg-butter/35', placeholder: 'Savings targets, mindful spending, debt payoff…' },
  { key: 'growth', label: 'Personal growth', tone: 'bg-lavender/35', placeholder: 'Books, curiosity, mindset, habits…' },
  { key: 'fun', label: 'Fun & rest', tone: 'bg-sand/50', placeholder: 'Hobbies, travel, slow weekends, joy…' },
]

const INITIAL_GOALS = {
  wordOfTheYear: '',
  areas: {
    health: '',
    family: '',
    work: '',
    money: '',
    growth: '',
    fun: '',
  },
}

export default function GoalsPage() {
  const [goals, setGoals, { saveState }] = usePlannerStorage('annual-goals', INITIAL_GOALS)

  const handleWordChange = (e) => {
    const wordOfTheYear = e.target.value
    setGoals((prev) => ({ ...prev, wordOfTheYear }))
  }

  const handleAreaChange = (areaKey, text) => {
    setGoals((prev) => ({
      ...prev,
      areas: { ...prev.areas, [areaKey]: text },
    }))
  }

  return (
    <PageShell
      eyebrow="Section 04 · Annual focus"
      title="Annual goals"
      subtitle="Choose one guiding Word of the Year and write down what matters most across six areas of life in 2027. Everything saves automatically as you type."
      badge="Word + 6 areas"
      accent="bg-sage/80"
      headerRight={<SaveBadge state={saveState} />}
    >
      <div className="rounded-3xl border border-oat/80 bg-butter/35 p-6 shadow-[0_2px_16px_rgba(62,55,49,0.03)] sm:p-8">
        <label htmlFor="word-of-the-year" className="block space-y-2">
          <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-muted">
            Word of the Year
          </span>
          <input
            id="word-of-the-year"
            type="text"
            value={goals.wordOfTheYear}
            onChange={handleWordChange}
            placeholder="e.g. Grounded, Bloom, Gentle…"
            className="w-full rounded-2xl border border-oat/80 bg-paper px-5 py-4 font-serif text-3xl text-ink outline-none transition placeholder:text-ink-muted/60 focus:border-taupe"
          />
          <span className="block text-xs text-ink-soft">
            One word or short phrase to return to throughout the year.
          </span>
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {LIFE_AREAS.map((area) => (
          <div
            key={area.key}
            className={`flex flex-col rounded-3xl border border-oat/80 p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)] sm:p-6 ${area.tone}`}
          >
            <label htmlFor={`goal-area-${area.key}`} className="mb-3 block">
              <span className="font-serif text-2xl font-normal text-ink">{area.label}</span>
            </label>
            <textarea
              id={`goal-area-${area.key}`}
              rows={6}
              value={goals.areas?.[area.key] ?? ''}
              onChange={(e) => handleAreaChange(area.key, e.target.value)}
              placeholder={area.placeholder}
              className="w-full flex-1 resize-y rounded-2xl border border-oat/70 bg-paper/90 p-3.5 text-sm leading-relaxed text-ink outline-none transition placeholder:text-ink-muted/65 focus:border-taupe focus:bg-paper"
            />
          </div>
        ))}
      </div>
    </PageShell>
  )
}
