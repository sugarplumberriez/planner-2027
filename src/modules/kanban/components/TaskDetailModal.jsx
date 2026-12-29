import { useEffect, useState } from 'react'
import {
  LABEL_COLOR_PRESETS,
  createKanbanId,
  getLabelStyle,
  isDueDateOverdue,
} from '../constants'

export default function TaskDetailModal({
  task,
  columnTitle,
  onClose,
  onUpdate,
  onDelete,
}) {
  const [labelText, setLabelText] = useState('')
  const [labelColor, setLabelColor] = useState('blue')
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    setConfirmDelete(false)
    setLabelText('')
  }, [task?.id])

  useEffect(() => {
    if (!task) return
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [task, onClose])

  if (!task) return null

  const overdue = isDueDateOverdue(task.dueDate)

  const handleAddLabel = (e) => {
    e.preventDefault()
    const preset = getLabelStyle(labelColor)
    const text = labelText.trim() || preset.name
    const nextLabels = [...(task.labels ?? []), { id: createKanbanId(), color: labelColor, text }]
    onUpdate({ labels: nextLabels })
    setLabelText('')
  }

  const handleRemoveLabel = (labelId) => {
    onUpdate({ labels: (task.labels ?? []).filter((l) => l.id !== labelId) })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/30 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-detail-heading"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-oat bg-paper p-6 shadow-[0_14px_45px_rgba(62,55,49,0.16)] sm:p-7">
        {/* Header */}
        <div className="mb-4 flex items-start justify-between gap-3 border-b border-oat/60 pb-3">
          <div className="space-y-0.5">
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-ink-muted">
              In column · {columnTitle}
            </p>
            <h2 id="task-detail-heading" className="font-serif text-2xl font-normal text-ink">
              Task details
            </h2>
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

        <div className="space-y-5">
          {/* Title */}
          <label className="block space-y-1.5">
            <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted">
              Title
            </span>
            <input
              type="text"
              value={task.title}
              onChange={(e) => onUpdate({ title: e.target.value })}
              aria-label="Task title"
              placeholder="Task title…"
              className="w-full rounded-2xl border border-oat/80 bg-cream/70 px-4 py-2.5 text-sm font-medium text-ink outline-none transition focus:border-taupe focus:bg-paper"
            />
          </label>

          {/* Description */}
          <label className="block space-y-1.5">
            <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted">
              Description
            </span>
            <textarea
              rows={4}
              value={task.description}
              onChange={(e) => onUpdate({ description: e.target.value })}
              aria-label="Task description"
              placeholder="Add notes, checklist details, or links…"
              className="w-full resize-y rounded-2xl border border-oat/80 bg-cream/70 p-3.5 text-xs leading-relaxed text-ink outline-none transition placeholder:text-ink-muted/65 focus:border-taupe focus:bg-paper"
            />
          </label>

          {/* Due date */}
          <label className="block space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted">
                Due date
              </span>
              {overdue && (
                <span className="rounded-full bg-[#fde4e2] px-2 py-0.5 text-[10px] font-semibold text-[#b4322b]">
                  Overdue
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={task.dueDate}
                onChange={(e) => onUpdate({ dueDate: e.target.value })}
                aria-label="Task due date"
                className="flex-1 rounded-2xl border border-oat/80 bg-cream/70 px-3.5 py-2 text-xs text-ink outline-none transition focus:border-taupe focus:bg-paper"
              />
              {task.dueDate && (
                <button
                  type="button"
                  onClick={() => onUpdate({ dueDate: '' })}
                  className="rounded-full border border-oat bg-cream px-3 py-2 text-[11px] text-ink-soft transition hover:bg-sand hover:text-ink"
                >
                  Clear
                </button>
              )}
            </div>
          </label>

          {/* Labels */}
          <div className="space-y-2.5">
            <span className="block text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted">
              Labels
            </span>

            {(task.labels ?? []).length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {task.labels.map((label) => {
                  const style = getLabelStyle(label.color)
                  return (
                    <span
                      key={label.id}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${style.bg} ${style.text} ${style.border}`}
                    >
                      <span>{label.text || style.name}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveLabel(label.id)}
                        aria-label={`Remove label ${label.text}`}
                        className="rounded-full leading-none opacity-70 transition hover:opacity-100"
                      >
                        ×
                      </button>
                    </span>
                  )
                })}
              </div>
            )}

            <form
              onSubmit={handleAddLabel}
              className="rounded-2xl border border-oat/75 bg-cream/60 p-3 space-y-2.5"
            >
              <div className="flex flex-wrap items-center gap-2">
                {LABEL_COLOR_PRESETS.map((preset) => {
                  const selected = labelColor === preset.key
                  return (
                    <button
                      key={preset.key}
                      type="button"
                      onClick={() => setLabelColor(preset.key)}
                      aria-label={`${preset.name} label color`}
                      title={preset.name}
                      className={`h-6 w-6 rounded-full border-2 transition ${
                        selected ? 'scale-110 border-ink ring-2 ring-ink/15' : 'border-paper hover:scale-105'
                      }`}
                      style={{ backgroundColor: preset.swatch }}
                    />
                  )
                })}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={labelText}
                  onChange={(e) => setLabelText(e.target.value)}
                  aria-label="New label text"
                  placeholder="Label text (e.g. Chapter 2, Urgent)…"
                  className="min-w-0 flex-1 rounded-xl border border-oat/80 bg-paper px-3 py-1.5 text-xs text-ink outline-none focus:border-taupe"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-full bg-sage/85 px-3.5 py-1.5 text-[11px] font-medium text-ink transition hover:bg-sage"
                >
                  + Add label
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Footer actions */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-oat/60 pt-4">
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="rounded-full border border-[#f0c5c2] bg-[#fdeceb] px-4 py-1.5 text-xs font-medium text-[#b4322b] transition hover:bg-[#fad8d5]"
            >
              Delete task
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-[#b4322b]">Delete this task?</span>
              <button
                type="button"
                onClick={onDelete}
                className="rounded-full bg-[#c94139] px-3.5 py-1.5 text-xs font-medium text-paper transition hover:bg-[#ad322b]"
              >
                Confirm delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="rounded-full border border-oat bg-cream px-3 py-1.5 text-xs text-ink-soft hover:bg-sand"
              >
                Cancel
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-ink px-5 py-1.5 text-xs font-medium text-paper transition hover:opacity-90"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
