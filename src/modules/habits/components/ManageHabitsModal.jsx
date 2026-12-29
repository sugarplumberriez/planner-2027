import { useState } from 'react'

export default function ManageHabitsModal({
  open,
  habits,
  onClose,
  onAdd,
  onRename,
  onDelete,
}) {
  const [draft, setDraft] = useState('')

  if (!open) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    const trimmed = draft.trim()
    if (!trimmed) return
    onAdd(trimmed)
    setDraft('')
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/30 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="manage-habits-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="w-full max-w-lg rounded-3xl border border-oat bg-paper p-6 shadow-[0_12px_40px_rgba(62,55,49,0.12)] sm:p-7">
        <div className="mb-4 flex items-start justify-between gap-3 border-b border-oat/60 pb-3">
          <div>
            <h2 id="manage-habits-title" className="font-serif text-3xl font-normal text-ink">
              Manage habits
            </h2>
            <p className="mt-0.5 text-xs text-ink-soft">
              Changes sync immediately across all 12 monthly Habit tabs and analytics.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-full px-2 py-1 text-lg leading-none text-ink-muted transition hover:bg-sand hover:text-ink"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mb-5 flex gap-2">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="New habit name (e.g. Morning walk, Read 20 pages)…"
            aria-label="New habit name"
            className="min-w-0 flex-1 rounded-2xl border border-oat/80 bg-cream px-3.5 py-2 text-xs text-ink outline-none transition placeholder:text-ink-muted/65 focus:border-taupe focus:bg-paper"
          />
          <button
            type="submit"
            className="shrink-0 rounded-full bg-sage px-4 py-2 text-xs font-medium text-ink transition hover:bg-sage/80"
          >
            + Add
          </button>
        </form>

        <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
          {habits.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-oat bg-cream/60 py-6 text-center text-xs italic text-ink-muted">
              No habits yet. Add your first habit above.
            </p>
          ) : (
            habits.map((habit, idx) => (
              <div
                key={habit.id}
                className="flex items-center gap-2 rounded-2xl border border-oat/75 bg-cream/70 px-3 py-2 focus-within:border-taupe focus-within:bg-paper"
              >
                <span className="w-5 shrink-0 text-[11px] font-medium text-ink-muted">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <input
                  type="text"
                  value={habit.name}
                  onChange={(e) => onRename(habit.id, e.target.value)}
                  aria-label={`Rename habit ${idx + 1}`}
                  className="min-w-0 flex-1 bg-transparent text-xs font-medium text-ink outline-none"
                />
                <button
                  type="button"
                  onClick={() => onDelete(habit.id)}
                  aria-label={`Delete habit ${habit.name || idx + 1}`}
                  className="shrink-0 rounded-full px-2 py-0.5 text-xs text-ink-muted transition hover:bg-blush/70 hover:text-blush-deep"
                >
                  Delete
                </button>
              </div>
            ))
          )}
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-oat/60 pt-4 text-[11px] text-ink-muted">
          <span>
            Stored in <code className="rounded bg-sand px-1 text-[10px]">dashboard-habits-list</code>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-ink px-5 py-1.5 text-xs font-medium text-paper transition hover:opacity-90"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  )
}
