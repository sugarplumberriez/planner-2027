import { usePlannerStorage } from '../../../hooks/usePlannerStorage'
import { ChecklistBlock } from '../shared'

const CATEGORIES = [
  { key: 'fruit', label: 'Fruit', tone: 'bg-blush/30' },
  { key: 'vegetables', label: 'Vegetables', tone: 'bg-sage/30' },
  { key: 'protein', label: 'Protein', tone: 'bg-butter/30' },
  { key: 'dairy-eggs', label: 'Dairy & eggs', tone: 'bg-cream' },
  { key: 'bakery-grains', label: 'Bakery & grains', tone: 'bg-sand/45' },
  { key: 'pantry', label: 'Pantry', tone: 'bg-lavender/25' },
  { key: 'frozen', label: 'Frozen', tone: 'bg-mist/35' },
  { key: 'household', label: 'Household', tone: 'bg-sage/20' },
]

export default function GroceryListTemplate({ slug }) {
  const [lists, setLists] = usePlannerStorage(`template-${slug}`, {})

  const updateCat = (key, nextItems, immediate) => {
    setLists((prev) => ({ ...(prev ?? {}), [key]: nextItems }), { immediate })
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {CATEGORIES.map((cat) => (
        <ChecklistBlock
          key={cat.key}
          title={cat.label}
          tone={cat.tone}
          items={lists?.[cat.key] ?? []}
          onChange={(next, immediate) => updateCat(cat.key, next, immediate)}
          placeholder={`Add ${cat.label.toLowerCase()}…`}
        />
      ))}
    </div>
  )
}
