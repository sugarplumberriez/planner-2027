import { usePlannerStorage } from '../../../hooks/usePlannerStorage'
import { DAYS_OF_WEEK, PillButton, TplCard } from '../shared'

const MEALS = ['Breakfast', 'Lunch', 'Dinner', 'Snacks']

function createInitial() {
  return DAYS_OF_WEEK.reduce((acc, day) => {
    acc[day] = { Breakfast: '', Lunch: '', Dinner: '', Snacks: '' }
    return acc
  }, {})
}

export default function MealPlannerTemplate({ slug }) {
  const [plan, setPlan] = usePlannerStorage(`template-${slug}`, createInitial)

  const updateCell = (day, meal, value) => {
    setPlan((prev) => ({
      ...createInitial(),
      ...prev,
      [day]: {
        ...(prev?.[day] ?? {}),
        [meal]: value,
      },
    }))
  }

  return (
    <TplCard
      title="Weekly meal planner"
      subtitle="Plan breakfast, lunch, dinner, and snacks for each day of the week."
      action={
        <PillButton
          tone="bg-sand/80 hover:bg-blush/60"
          onClick={() => setPlan(createInitial(), { immediate: true })}
        >
          Clear week
        </PillButton>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] border-separate border-spacing-1.5 text-left text-xs">
          <thead>
            <tr className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">
              <th className="w-28 pb-1.5 pl-1">Day</th>
              {MEALS.map((meal) => (
                <th key={meal} className="pb-1.5 pl-1">{meal}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {DAYS_OF_WEEK.map((day, idx) => (
              <tr key={day}>
                <td className="align-top pt-2.5 pl-1 font-serif text-lg text-ink">
                  {day}
                </td>
                {MEALS.map((meal) => (
                  <td key={meal} className="align-top">
                    <textarea
                      rows={2}
                      value={plan?.[day]?.[meal] ?? ''}
                      onChange={(e) => updateCell(day, meal, e.target.value)}
                      aria-label={`${day} ${meal}`}
                      placeholder="—"
                      className={`w-full resize-y rounded-2xl border border-oat/75 p-2.5 text-xs leading-relaxed text-ink outline-none transition placeholder:text-ink-muted/55 focus:border-taupe focus:bg-paper ${
                        idx >= 5 ? 'bg-blush/15' : 'bg-cream/65'
                      }`}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </TplCard>
  )
}
