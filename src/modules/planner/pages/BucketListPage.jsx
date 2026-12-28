import PageShell, { SaveBadge } from '../components/PageShell'
import { usePlannerStorage } from '../hooks/usePlannerStorage'

function createDefaultBucketList() {
  return Array.from({ length: 36 }, (_, idx) => ({
    number: idx + 1,
    text: '',
    done: false,
  }))
}

export default function BucketListPage() {
  const [items, setItems, { saveState }] = usePlannerStorage(
    'bucket-list',
    createDefaultBucketList,
  )

  const completedCount = items.filter((item) => item.done).length
  const progressPct = Math.round((completedCount / items.length) * 100)

  const handleToggle = (number) => {
    setItems(
      (prev) =>
        prev.map((item) => (item.number === number ? { ...item, done: !item.done } : item)),
      { immediate: true },
    )
  }

  const handleTextChange = (number, text) => {
    setItems((prev) =>
      prev.map((item) => (item.number === number ? { ...item, text } : item)),
    )
  }

  return (
    <PageShell
      eyebrow="Section 06 · 36 little adventures"
      title="Bucket list"
      subtitle="Thirty-six small adventures, experiences, and moments to try in 2027. Click the circle to mark an item done and type directly to edit."
      badge={`${completedCount} / ${items.length} done`}
      accent="bg-mist/80"
      headerRight={<SaveBadge state={saveState} />}
    >
      <div className="rounded-3xl border border-oat/80 bg-paper p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)] sm:p-6">
        <div className="mb-5 flex items-center gap-4">
          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-sand">
            <div
              className="h-full rounded-full bg-sage-deep/75 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="shrink-0 text-xs font-medium text-ink-soft">{progressPct}%</span>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          {items.map((item) => (
            <div
              key={item.number}
              className={`flex items-center gap-3 rounded-2xl border px-3.5 py-2.5 transition ${
                item.done
                  ? 'border-sage bg-sage/35'
                  : 'border-oat/80 bg-cream/70 focus-within:border-taupe focus-within:bg-paper'
              }`}
            >
              <button
                type="button"
                role="checkbox"
                aria-checked={item.done}
                aria-label={`Mark adventure ${item.number} as ${item.done ? 'not done' : 'done'}`}
                onClick={() => handleToggle(item.number)}
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-medium transition ${
                  item.done
                    ? 'border-sage-deep bg-sage-deep text-paper'
                    : 'border-taupe/80 bg-paper text-transparent hover:border-sage-deep'
                }`}
              >
                ✓
              </button>
              <span
                className={`w-5 shrink-0 text-[11px] font-medium ${
                  item.done ? 'text-sage-deep' : 'text-ink-muted'
                }`}
              >
                {String(item.number).padStart(2, '0')}
              </span>
              <input
                type="text"
                value={item.text}
                onChange={(e) => handleTextChange(item.number, e.target.value)}
                placeholder="Write an adventure…"
                aria-label={`Adventure ${item.number}`}
                className={`min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-ink-muted/65 ${
                  item.done ? 'text-ink-soft line-through' : 'text-ink'
                }`}
              />
            </div>
          ))}
        </div>
      </div>
    </PageShell>
  )
}
