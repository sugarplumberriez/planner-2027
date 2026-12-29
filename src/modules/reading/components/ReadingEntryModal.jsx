import { useEffect, useState } from 'react'
import {
  ENTRY_STATUSES,
  ENTRY_TYPES,
  SPINE_COLOR_PRESETS,
  SPINE_HEIGHT_OPTIONS,
  randomSpineColor,
  randomSpineHeight,
} from '../constants'

function TypeIcon({ type }) {
  const props = {
    viewBox: '0 0 20 20',
    className: 'h-4 w-4 shrink-0',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.5',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  }
  if (type === 'novel') {
    return (
      <svg {...props}>
        <path d="M4 3.5A1.5 1.5 0 0 1 5.5 2H16v14H5.5A1.5 1.5 0 0 0 4 17.5z" />
        <path d="M4 16.5A1.5 1.5 0 0 0 5.5 18H16" />
        <path d="M9 6h4M9 9h4" />
      </svg>
    )
  }
  if (type === 'substack') {
    return (
      <svg {...props}>
        <rect x="3" y="4" width="14" height="12" rx="2" />
        <path d="M3.5 5.5 10 10.5l6.5-5" />
      </svg>
    )
  }
  return (
    <svg {...props}>
      <path d="M3 4.5C3 3.7 3.7 3 4.5 3H10v14H4.5C3.7 17 3 16.3 3 15.5z" />
      <path d="M17 4.5C17 3.7 16.3 3 15.5 3H10v14h5.5c.8 0 1.5-.7 1.5-1.5z" />
    </svg>
  )
}

function buildInitialForm(entry) {
  if (entry) {
    return {
      title: entry.title ?? '',
      author: entry.author ?? '',
      type: entry.type ?? 'book',
      status: entry.status ?? 'wishlist',
      rating: entry.rating ?? 0,
      startedDate: entry.startedDate ?? '',
      finishedDate: entry.finishedDate ?? '',
      spineColor: entry.spineColor ?? SPINE_COLOR_PRESETS[2].hex,
      spineHeight: entry.spineHeight ?? 'medium',
      notes: entry.notes ?? '',
      favouriteQuote: entry.favouriteQuote ?? '',
      substackUrl: entry.substackUrl ?? '',
    }
  }
  return {
    title: '',
    author: '',
    type: 'book',
    status: 'finished',
    rating: 0,
    startedDate: '',
    finishedDate: '',
    spineColor: randomSpineColor(),
    spineHeight: randomSpineHeight(),
    notes: '',
    favouriteQuote: '',
    substackUrl: '',
  }
}

export default function ReadingEntryModal({ open, entry, onClose, onSave, onDelete }) {
  const [form, setForm] = useState(() => buildInitialForm(entry))
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    if (open) {
      setForm(buildInitialForm(entry))
      setError('')
      setConfirmDelete(false)
    }
  }, [open, entry])

  useEffect(() => {
    if (!open) return
    const onEsc = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onEsc)
    return () => window.removeEventListener('keydown', onEsc)
  }, [open, onClose])

  if (!open) return null

  const isEdit = Boolean(entry?.id)
  const isFinished = form.status === 'finished'
  const isSubstack = form.type === 'substack'

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (error) setError('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.title.trim()) {
      setError('Please enter a title.')
      return
    }
    if (!isSubstack && !form.author.trim()) {
      setError('Please enter an author for books and novels.')
      return
    }
    onSave(form)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/30 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reading-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-oat bg-paper p-6 shadow-[0_16px_48px_rgba(62,55,49,0.18)] sm:p-7"
      >
        <div className="mb-5 flex items-start justify-between gap-3 border-b border-oat/60 pb-3">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-ink-muted">
              {isEdit ? 'Edit reading entry' : 'New reading entry'}
            </p>
            <h2 id="reading-modal-title" className="font-serif text-3xl font-normal text-ink">
              {isEdit ? entry.title || 'Edit book' : 'Add to bookshelf'}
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
          {error && (
            <p className="rounded-2xl border border-[#f0c5c2] bg-[#fdeceb] px-4 py-2 text-xs font-medium text-[#b4322b]">
              {error}
            </p>
          )}

          {/* Type segmented buttons */}
          <div className="space-y-1.5">
            <span className="block text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted">
              Type
            </span>
            <div className="grid grid-cols-3 gap-2">
              {ENTRY_TYPES.map((t) => {
                const active = form.type === t.key
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setField('type', t.key)}
                    aria-pressed={active}
                    className={`flex items-center justify-center gap-2 rounded-2xl border px-3 py-2.5 text-xs font-medium transition ${
                      active
                        ? 'border-sage-deep/60 bg-sage/70 text-ink shadow-xs'
                        : 'border-oat bg-cream/70 text-ink-soft hover:bg-sand/70 hover:text-ink'
                    }`}
                  >
                    <TypeIcon type={t.key} />
                    <span>{t.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Title & Author */}
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted">
                Title <span className="text-blush-deep">*</span>
              </span>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setField('title', e.target.value)}
                aria-label="Reading title"
                placeholder={isSubstack ? 'Essay title…' : 'Book title…'}
                className="w-full rounded-2xl border border-oat/80 bg-cream/70 px-3.5 py-2 text-xs text-ink outline-none focus:border-taupe focus:bg-paper"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted">
                {isSubstack ? 'Writer / Publication' : 'Author'}{' '}
                {!isSubstack && <span className="text-blush-deep">*</span>}
              </span>
              <input
                type="text"
                value={form.author}
                onChange={(e) => setField('author', e.target.value)}
                aria-label="Author"
                placeholder={isSubstack ? 'Optional newsletter name…' : 'Author name…'}
                className="w-full rounded-2xl border border-oat/80 bg-cream/70 px-3.5 py-2 text-xs text-ink outline-none focus:border-taupe focus:bg-paper"
              />
            </label>
          </div>

          {/* Substack URL (only when type = substack) */}
          {isSubstack && (
            <label className="block space-y-1.5">
              <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted">
                Article URL (optional)
              </span>
              <input
                type="url"
                value={form.substackUrl}
                onChange={(e) => setField('substackUrl', e.target.value)}
                aria-label="Substack article URL"
                placeholder="https://example.substack.com/p/..."
                className="w-full rounded-2xl border border-oat/80 bg-cream/70 px-3.5 py-2 text-xs text-ink outline-none focus:border-taupe focus:bg-paper"
              />
            </label>
          )}

          {/* Status & Dates */}
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block space-y-1.5">
              <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted">
                Status
              </span>
              <select
                value={form.status}
                onChange={(e) => setField('status', e.target.value)}
                aria-label="Reading status"
                className="w-full rounded-2xl border border-oat/80 bg-cream/70 px-3 py-2 text-xs text-ink outline-none focus:border-taupe focus:bg-paper"
              >
                {ENTRY_STATUSES.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted">
                Started date
              </span>
              <input
                type="date"
                value={form.startedDate}
                onChange={(e) => setField('startedDate', e.target.value)}
                aria-label="Started date"
                className="w-full rounded-2xl border border-oat/80 bg-cream/70 px-3 py-2 text-xs text-ink outline-none focus:border-taupe focus:bg-paper"
              />
            </label>

            {isFinished && (
              <label className="block space-y-1.5">
                <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted">
                  Finished date
                </span>
                <input
                  type="date"
                  value={form.finishedDate}
                  onChange={(e) => setField('finishedDate', e.target.value)}
                  aria-label="Finished date"
                  className="w-full rounded-2xl border border-oat/80 bg-cream/70 px-3 py-2 text-xs text-ink outline-none focus:border-taupe focus:bg-paper"
                />
              </label>
            )}
          </div>

          {/* Rating (active when Finished) */}
          <div className="space-y-1.5">
            <span className="block text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted">
              Rating {!isFinished && <span className="normal-case italic">(available when Finished)</span>}
            </span>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => {
                const filled = isFinished && star <= form.rating
                return (
                  <button
                    key={star}
                    type="button"
                    disabled={!isFinished}
                    onClick={() => setField('rating', form.rating === star ? 0 : star)}
                    aria-label={`${star} star${star === 1 ? '' : 's'}`}
                    className={`text-2xl leading-none transition ${
                      !isFinished
                        ? 'cursor-not-allowed text-oat/70'
                        : filled
                          ? 'text-[#c49245] hover:scale-110'
                          : 'text-oat hover:scale-110 hover:text-[#d8b47c]'
                    }`}
                  >
                    ★
                  </button>
                )
              })}
              {isFinished && form.rating > 0 && (
                <span className="ml-2 text-xs font-medium text-ink-soft">{form.rating} / 5</span>
              )}
            </div>
          </div>

          {/* Spine Color & Height customization */}
          <div className="grid gap-4 rounded-2xl border border-oat/75 bg-cream/55 p-4 sm:grid-cols-2">
            {/* Spine Color */}
            <div className="space-y-2.5">
              <span className="block text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted">
                Spine color
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {SPINE_COLOR_PRESETS.map((preset) => {
                  const selected = form.spineColor.toLowerCase() === preset.hex.toLowerCase()
                  return (
                    <button
                      key={preset.key}
                      type="button"
                      onClick={() => setField('spineColor', preset.hex)}
                      aria-label={`Spine color ${preset.name}`}
                      title={preset.name}
                      className={`h-7 w-7 rounded-full border-2 transition ${
                        selected ? 'scale-110 border-ink ring-2 ring-ink/15' : 'border-paper hover:scale-105'
                      }`}
                      style={{ backgroundColor: preset.hex }}
                    />
                  )
                })}
                <label
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-oat bg-paper px-2.5 py-1 text-[10px] font-medium text-ink-soft transition hover:border-taupe"
                  title="Pick any custom color"
                >
                  <input
                    type="color"
                    value={form.spineColor}
                    onChange={(e) => setField('spineColor', e.target.value)}
                    aria-label="Custom spine color"
                    className="h-4 w-4 cursor-pointer rounded-full border-0 bg-transparent p-0"
                  />
                  <span>Custom</span>
                </label>
              </div>
              <p className="text-[10px] font-mono text-ink-muted">{form.spineColor.toUpperCase()}</p>
            </div>

            {/* Spine Height visual mini previews */}
            <div className="space-y-2.5">
              <span className="block text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted">
                Spine height
              </span>
              <div className="flex items-end gap-3">
                {SPINE_HEIGHT_OPTIONS.map((opt) => {
                  const selected = form.spineHeight === opt.key
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setField('spineHeight', opt.key)}
                      aria-pressed={selected}
                      className={`flex flex-1 flex-col items-center justify-end gap-1.5 rounded-2xl border px-2 py-2.5 transition ${
                        selected
                          ? 'border-ink bg-paper shadow-xs'
                          : 'border-oat/80 bg-paper/55 hover:border-taupe hover:bg-paper'
                      }`}
                    >
                      <span
                        className="w-4 rounded-t-[3px] rounded-b-[1px] border border-ink/15 transition-all"
                        style={{
                          height: `${opt.previewPx}px`,
                          backgroundColor: form.spineColor,
                        }}
                      />
                      <span className="text-[10px] font-medium text-ink-soft">{opt.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Notes & Favourite quote */}
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted">
                Notes (optional)
              </span>
              <textarea
                rows={3}
                value={form.notes}
                onChange={(e) => setField('notes', e.target.value)}
                aria-label="Reading notes"
                placeholder="Thoughts, summary, takeaways…"
                className="w-full resize-y rounded-2xl border border-oat/80 bg-cream/70 p-3 text-xs leading-relaxed text-ink outline-none focus:border-taupe focus:bg-paper"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted">
                Favourite quote (optional)
              </span>
              <textarea
                rows={3}
                value={form.favouriteQuote}
                onChange={(e) => setField('favouriteQuote', e.target.value)}
                aria-label="Favourite quote"
                placeholder="“A line worth keeping…”"
                className="w-full resize-y rounded-2xl border border-oat/80 bg-cream/70 p-3 text-xs italic leading-relaxed text-ink outline-none focus:border-taupe focus:bg-paper"
              />
            </label>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-oat/60 pt-4">
          <div>
            {isEdit && !confirmDelete && (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="rounded-full border border-[#f0c5c2] bg-[#fdeceb] px-4 py-1.5 text-xs font-medium text-[#b4322b] transition hover:bg-[#fad8d5]"
              >
                Delete
              </button>
            )}
            {isEdit && confirmDelete && (
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-[#b4322b]">Remove entry?</span>
                <button
                  type="button"
                  onClick={() => {
                    onDelete(entry.id)
                    onClose()
                  }}
                  className="rounded-full bg-[#c94139] px-3.5 py-1.5 text-xs font-medium text-paper hover:bg-[#ad322b]"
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
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-oat bg-cream px-4 py-2 text-xs font-medium text-ink-soft transition hover:bg-sand hover:text-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-sage px-5 py-2 text-xs font-medium text-ink shadow-xs transition hover:bg-sage/80"
            >
              {isEdit ? 'Save changes' : 'Save'}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
