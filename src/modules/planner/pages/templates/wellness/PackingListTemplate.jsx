import { usePlannerStorage } from '../../../hooks/usePlannerStorage'
import { ChecklistBlock } from '../shared'

const CATEGORIES = [
  { key: 'clothes', label: 'Clothes', tone: 'bg-blush/30' },
  { key: 'toiletries', label: 'Toiletries', tone: 'bg-lavender/30' },
  { key: 'tech', label: 'Tech', tone: 'bg-mist/35' },
  { key: 'documents', label: 'Documents', tone: 'bg-butter/30' },
  { key: 'health', label: 'Health', tone: 'bg-sage/30' },
  { key: 'shoes', label: 'Shoes', tone: 'bg-sand/45' },
  { key: 'extras', label: 'Extras', tone: 'bg-cream' },
  { key: 'before-leave', label: 'Before I leave', tone: 'bg-sage/20' },
]

export default function PackingListTemplate({ slug }) {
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
