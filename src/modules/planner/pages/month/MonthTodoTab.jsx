import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { SaveBadge } from '../../components/PageShell'
import { createId, usePlannerStorage } from '../../hooks/usePlannerStorage'

const PRIORITY_COLUMNS = [
  {
    key: 'must',
    label: 'Must do',
    hint: 'Top priorities that truly matter',
    tone: 'bg-blush/30',
    badge: 'bg-blush/80',
  },
  {
    key: 'should',
    label: 'Should do',
    hint: 'Important tasks when space allows',
    tone: 'bg-butter/30',
    badge: 'bg-butter/85',
  },
  {
    key: 'could',
    label: 'Could do',
    hint: 'Nice-to-have ideas & extras',
    tone: 'bg-mist/35',
    badge: 'bg-mist/90',
  },
]

const INITIAL_TODOS = {
  must: [],
  should: [],
  could: [],
}

function TodoColumn({ column, items, onAdd, onToggle, onUpdate, onRemove }) {
  const [draft, setDraft] = useState('')
  const doneCount = items.filter((item) => item.done).length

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
      <div className="mb-4 flex items-start justify-between gap-2 border-b border-oat/60 pb-3">
        <div>
          <h3 className="font-serif text-2xl font-normal text-ink">{column.label}</h3>
          <p className="mt-0.5 text-[11px] text-ink-soft">{column.hint}</p>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium text-ink-soft ${column.badge}`}>
          {doneCount}/{items.length}
        </span>
      </div>

      <div className="flex-1 space-y-2">
        {items.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-oat bg-paper/55 px-3 py-6 text-center text-xs italic text-ink-muted">
            No tasks yet
          </p>
        ) : (
          items.map((item, idx) => (
            <div
              key={item.id}
              className={`flex items-center gap-2.5 rounded-2xl border px-3 py-2.5 transition ${
                item.done
                  ? 'border-sage bg-sage/35'
                  : 'border-oat/75 bg-paper/95 focus-within:border-taupe focus-within:bg-paper'
              }`}
            >
              <button
                type="button"
                role="checkbox"
                aria-checked={item.done}
                aria-label={`Mark ${column.label} task ${idx + 1} as ${item.done ? 'not done' : 'done'}`}
                onClick={() => onToggle(column.key, item.id)}
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-medium transition ${
                  item.done
                    ? 'border-sage-deep bg-sage-deep text-paper'
                    : 'border-taupe/80 bg-paper text-transparent hover:border-sage-deep'
                }`}
              >
                ✓
              </button>
              <input
                type="text"
                value={item.text}
                onChange={(e) => onUpdate(column.key, item.id, e.target.value)}
                aria-label={`${column.label} task ${idx + 1}`}
                className={`min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-ink-muted/65 ${
                  item.done ? 'text-ink-soft line-through' : 'text-ink'
                }`}
              />
              <button
                type="button"
                onClick={() => onRemove(column.key, item.id)}
                aria-label={`Delete ${item.text || 'task'}`}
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
          placeholder="Add a task…"
          aria-label={`Add task to ${column.label}`}
          className="min-w-0 flex-1 rounded-xl border border-oat/80 bg-paper/90 px-3 py-1.5 text-xs text-ink outline-none transition placeholder:text-ink-muted/70 focus:border-taupe focus:bg-paper"
        />
        <button
          type="submit"
          className="shrink-0 rounded-full bg-paper px-3.5 py-1.5 text-[11px] font-medium text-ink shadow-xs transition hover:bg-sage/70"
        >
          + Add
        </button>
      </form>
    </div>
  )
}

export default function MonthTodoTab() {
  const { month } = useOutletContext()
  const [todos, setTodos, { saveState }] = usePlannerStorage(
    `${month.slug}-todo`,
    INITIAL_TODOS,
  )

  const totalCount = PRIORITY_COLUMNS.reduce(
    (sum, col) => sum + (todos[col.key]?.length ?? 0),
    0,
  )
  const doneCount = PRIORITY_COLUMNS.reduce(
    (sum, col) => sum + (todos[col.key]?.filter((t) => t.done).length ?? 0),
    0,
  )
  const pct = totalCount === 0 ? 0 : Math.round((doneCount / totalCount) * 100)

  const handleAdd = (colKey, text) => {
    setTodos(
      (prev) => ({
        ...prev,
        [colKey]: [...(prev[colKey] ?? []), { id: createId(), text, done: false }],
      }),
      { immediate: true },
    )
  }

  const handleToggle = (colKey, itemId) => {
    setTodos(
      (prev) => ({
        ...prev,
        [colKey]: (prev[colKey] ?? []).map((item) =>
          item.id === itemId ? { ...item, done: !item.done } : item,
        ),
      }),
      { immediate: true },
    )
  }

  const handleUpdate = (colKey, itemId, text) => {
    setTodos((prev) => ({
      ...prev,
      [colKey]: (prev[colKey] ?? []).map((item) =>
        item.id === itemId ? { ...item, text } : item,
      ),
    }))
  }

  const handleRemove = (colKey, itemId) => {
    setTodos(
      (prev) => ({
        ...prev,
        [colKey]: (prev[colKey] ?? []).filter((item) => item.id !== itemId),
      }),
      { immediate: true },
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-3xl border border-oat/80 bg-paper px-5 py-4 shadow-[0_2px_16px_rgba(62,55,49,0.03)] sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-serif text-2xl font-normal text-ink">
              {month.name} to-do list
            </h2>
            <span className="text-xs font-medium text-ink-soft">
              {doneCount} / {totalCount} completed ({pct}%)
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-sand">
            <div
              className="h-full rounded-full bg-sage-deep/75 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
        <div className="shrink-0 sm:pl-4">
          <SaveBadge state={saveState} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {PRIORITY_COLUMNS.map((col) => (
          <TodoColumn
            key={col.key}
            column={col}
            items={todos[col.key] ?? []}
            onAdd={handleAdd}
            onToggle={handleToggle}
            onUpdate={handleUpdate}
            onRemove={handleRemove}
          />
        ))}
      </div>
    </div>
  )
}
