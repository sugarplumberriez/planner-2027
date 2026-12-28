import { useState } from 'react'
import PageShell, { SaveBadge } from '../components/PageShell'
import { createId, usePlannerStorage } from '../hooks/usePlannerStorage'

const MEMORY_COLUMNS = [
  { key: 'favourite', label: 'Favourite memories', tone: 'bg-blush/35', placeholder: 'A moment to remember…' },
  { key: 'proudest', label: 'Proudest moments', tone: 'bg-butter/35', placeholder: 'Something you achieved…' },
  { key: 'lessons', label: 'Lessons learned', tone: 'bg-mist/35', placeholder: 'A gentle insight…' },
  { key: 'grateful', label: 'Grateful for', tone: 'bg-sage/35', placeholder: 'Someone or something dear…' },
]

const INITIAL_MEMORIES = {
  favourite: [],
  proudest: [],
  lessons: [],
  grateful: [],
}

function MemoryColumn({ column, items, onAdd, onUpdate, onRemove }) {
  const [draft, setDraft] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    const trimmed = draft.trim()
    if (!trimmed) return
    onAdd(column.key, trimmed)
    setDraft('')
  }

  return (
    <div
      className={`flex flex-col rounded-3xl border border-oat/80 p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)] ${column.tone}`}
    >
      <div className="mb-3 flex items-baseline justify-between border-b border-oat/60 pb-2.5">
        <h2 className="font-serif text-2xl font-normal text-ink">{column.label}</h2>
        <span className="text-[11px] font-medium text-ink-muted">{items.length}</span>
      </div>

      <div className="flex-1 space-y-2">
        {items.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-oat bg-paper/55 px-3 py-5 text-center text-xs italic text-ink-muted">
            No entries yet
          </p>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="group flex items-start gap-2 rounded-2xl border border-oat/70 bg-paper/90 px-3 py-2"
            >
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-taupe" aria-hidden="true" />
              <textarea
                rows={2}
                value={item.text}
                onChange={(e) => onUpdate(column.key, item.id, e.target.value)}
                aria-label={`${column.label} entry`}
                className="min-w-0 flex-1 resize-y bg-transparent text-xs leading-relaxed text-ink outline-none placeholder:text-ink-muted/70"
              />
              <button
                type="button"
                onClick={() => onRemove(column.key, item.id)}
                aria-label={`Remove entry from ${column.label}`}
                className="shrink-0 rounded-full px-1.5 py-0.5 text-sm leading-none text-ink-muted opacity-60 transition hover:bg-blush/60 hover:text-blush-deep hover:opacity-100"
              >
                ×
              </button>
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-4 flex gap-2 border-t border-oat/50 pt-3">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={column.placeholder}
          aria-label={`New entry for ${column.label}`}
          className="min-w-0 flex-1 rounded-xl border border-oat/80 bg-paper/90 px-3 py-1.5 text-xs text-ink outline-none transition placeholder:text-ink-muted/70 focus:border-taupe focus:bg-paper"
        />
        <button
          type="submit"
          className="shrink-0 rounded-full bg-paper px-3 py-1.5 text-[11px] font-medium text-ink shadow-xs transition hover:bg-sage/60"
        >
          + Add
        </button>
      </form>
    </div>
  )
}

export default function MemoriesPage() {
  const [memories, setMemories, { saveState }] = usePlannerStorage('memories', INITIAL_MEMORIES)

  const totalCount = MEMORY_COLUMNS.reduce(
    (sum, col) => sum + (memories[col.key]?.length ?? 0),
    0,
  )

  const handleAdd = (colKey, text) => {
    setMemories(
      (prev) => ({
        ...prev,
        [colKey]: [...(prev[colKey] ?? []), { id: createId(), text }],
      }),
      { immediate: true },
    )
  }

  const handleUpdate = (colKey, itemId, text) => {
    setMemories((prev) => ({
      ...prev,
      [colKey]: (prev[colKey] ?? []).map((item) =>
        item.id === itemId ? { ...item, text } : item,
      ),
    }))
  }

  const handleRemove = (colKey, itemId) => {
    setMemories(
      (prev) => ({
        ...prev,
        [colKey]: (prev[colKey] ?? []).filter((item) => item.id !== itemId),
      }),
      { immediate: true },
    )
  }

  return (
    <PageShell
      eyebrow="Section 09 · Looking back"
      title="2027 memories"
      subtitle="Gather your favourite moments, wins, lessons, and gratitude throughout the year. Add as many rows as you like in each column."
      badge={`${totalCount} ${totalCount === 1 ? 'memory' : 'memories'}`}
      accent="bg-blush/75"
      headerRight={<SaveBadge state={saveState} />}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {MEMORY_COLUMNS.map((col) => (
          <MemoryColumn
            key={col.key}
            column={col}
            items={memories[col.key] ?? []}
            onAdd={handleAdd}
            onUpdate={handleUpdate}
            onRemove={handleRemove}
          />
        ))}
      </div>
    </PageShell>
  )
}
