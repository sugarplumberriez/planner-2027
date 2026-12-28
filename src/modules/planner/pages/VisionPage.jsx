import { useState } from 'react'
import PageShell, { SaveBadge } from '../components/PageShell'
import { createId, usePlannerStorage } from '../hooks/usePlannerStorage'

const VISION_CATEGORIES = [
  { key: 'places', label: 'Places', tone: 'bg-mist/40' },
  { key: 'feelings', label: 'Feelings', tone: 'bg-blush/35' },
  { key: 'big-dreams', label: 'Big dreams', tone: 'bg-lavender/40' },
  { key: 'home', label: 'Home', tone: 'bg-sand/55' },
  { key: 'loved-ones', label: 'Loved ones', tone: 'bg-blush/30' },
  { key: 'health', label: 'Health', tone: 'bg-sage/35' },
  { key: 'work', label: 'Work', tone: 'bg-mist/30' },
  { key: 'me-time', label: 'Me-time', tone: 'bg-butter/40' },
]

const INITIAL_BOARD = {
  places: [],
  feelings: [],
  'big-dreams': [],
  home: [],
  'loved-ones': [],
  health: [],
  work: [],
  'me-time': [],
}

function VisionCategoryCard({ category, cards, onAdd, onUpdate, onRemove }) {
  const [draft, setDraft] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    const trimmed = draft.trim()
    if (!trimmed) return
    onAdd(category.key, trimmed)
    setDraft('')
  }

  return (
    <div
      className={`flex flex-col rounded-3xl border border-oat/80 p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)] ${category.tone}`}
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-serif text-2xl font-normal text-ink">{category.label}</h2>
        <span className="text-[11px] font-medium text-ink-muted">{cards.length}</span>
      </div>

      <div className="flex-1 space-y-2.5">
        {cards.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-oat bg-paper/55 px-3 py-6 text-center text-xs italic text-ink-muted">
            Add words, affirmations, or visual ideas…
          </div>
        ) : (
          cards.map((card) => (
            <div
              key={card.id}
              className="group relative rounded-2xl border border-oat/70 bg-paper/95 p-3 shadow-[0_1px_4px_rgba(62,55,49,0.03)]"
            >
              <button
                type="button"
                onClick={() => onRemove(category.key, card.id)}
                aria-label={`Remove card from ${category.label}`}
                className="absolute top-2 right-2 rounded-full px-1.5 py-0.5 text-xs leading-none text-ink-muted opacity-60 transition hover:bg-blush/60 hover:text-blush-deep hover:opacity-100 focus:opacity-100"
              >
                ×
              </button>
              <textarea
                rows={2}
                value={card.text}
                onChange={(e) => onUpdate(category.key, card.id, e.target.value)}
                aria-label={`${category.label} card text`}
                className="w-full resize-none bg-transparent pr-5 text-sm leading-relaxed text-ink outline-none placeholder:text-ink-muted/70"
              />
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Add a note…"
          aria-label={`Add note to ${category.label}`}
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

export default function VisionPage() {
  const [board, setBoard, { saveState }] = usePlannerStorage('vision-board', INITIAL_BOARD)

  const handleAdd = (categoryKey, text) => {
    setBoard(
      (prev) => ({
        ...prev,
        [categoryKey]: [...(prev[categoryKey] ?? []), { id: createId(), text }],
      }),
      { immediate: true },
    )
  }

  const handleUpdate = (categoryKey, cardId, text) => {
    setBoard((prev) => ({
      ...prev,
      [categoryKey]: (prev[categoryKey] ?? []).map((card) =>
        card.id === cardId ? { ...card, text } : card,
      ),
    }))
  }

  const handleRemove = (categoryKey, cardId) => {
    setBoard(
      (prev) => ({
        ...prev,
        [categoryKey]: (prev[categoryKey] ?? []).filter((card) => card.id !== cardId),
      }),
      { immediate: true },
    )
  }

  return (
    <PageShell
      eyebrow="Section 05 · Mood board"
      title="Vision board"
      subtitle="Collect inspiring words, feelings, and intentions across eight life categories. Text cards auto-save locally; image uploads can be added later."
      badge="8 categories · Text mode"
      accent="bg-lavender/80"
      headerRight={<SaveBadge state={saveState} />}
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {VISION_CATEGORIES.map((category) => (
          <VisionCategoryCard
            key={category.key}
            category={category}
            cards={board[category.key] ?? []}
            onAdd={handleAdd}
            onUpdate={handleUpdate}
            onRemove={handleRemove}
          />
        ))}
      </div>
    </PageShell>
  )
}
