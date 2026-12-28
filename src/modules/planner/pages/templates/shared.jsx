import { useState } from 'react'
import { createId } from '../../hooks/usePlannerStorage'

export const DAYS_OF_WEEK = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
]

export const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
]

export function toNum(val) {
  if (val === '' || val === null || val === undefined) return 0
  const n = Number(val)
  return Number.isFinite(n) ? n : 0
}

export function formatNumber(num, decimals = 2) {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num)
}

export function TplCard({ title, subtitle, action, tone = 'bg-paper', className = '', children }) {
  return (
    <section
      className={`rounded-3xl border border-oat/80 p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)] sm:p-6 ${tone} ${className}`}
    >
      {(title || subtitle || action) && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && <h2 className="font-serif text-2xl font-normal text-ink">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-xs text-ink-soft">{subtitle}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      {children}
    </section>
  )
}

export function CheckboxCircle({ checked, onChange, ariaLabel, size = 'md' }) {
  const dims = size === 'sm' ? 'h-4.5 w-4.5 text-[9px]' : 'h-5 w-5 text-[11px]'
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={Boolean(checked)}
      aria-label={ariaLabel}
      onClick={onChange}
      className={`inline-flex shrink-0 items-center justify-center rounded-full border font-medium transition ${dims} ${
        checked
          ? 'border-sage-deep bg-sage-deep text-paper'
          : 'border-taupe/80 bg-paper text-transparent hover:border-sage-deep'
      }`}
    >
      ✓
    </button>
  )
}

export function DeleteBtn({ onClick, ariaLabel }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className="shrink-0 rounded-full px-1.5 py-0.5 text-sm leading-none text-ink-muted opacity-60 transition hover:bg-blush/60 hover:text-blush-deep hover:opacity-100"
    >
      ×
    </button>
  )
}

export function StarRating({ value = 0, onChange, ariaLabel = 'Rating', readOnly = false }) {
  return (
    <div className="inline-flex items-center gap-0.5" role={readOnly ? 'img' : 'group'} aria-label={ariaLabel}>
      {[1, 2, 3, 4, 5].map((star) => {
        const active = star <= value
        if (readOnly) {
          return (
            <span
              key={star}
              className={`text-sm leading-none ${active ? 'text-[#c49245]' : 'text-oat'}`}
              aria-hidden="true"
            >
              ★
            </span>
          )
        }
        return (
          <button
            key={star}
            type="button"
            onClick={() => onChange(value === star ? 0 : star)}
            aria-label={`${star} star${star === 1 ? '' : 's'}`}
            className={`text-base leading-none transition hover:scale-110 ${
              active ? 'text-[#c49245]' : 'text-oat hover:text-[#d8b47c]'
            }`}
          >
            ★
          </button>
        )
      })}
    </div>
  )
}

export function NumberInput({ value, onChange, ariaLabel, placeholder = '0', className = '', step = '0.01', min = '0' }) {
  return (
    <input
      type="number"
      step={step}
      min={min}
      inputMode="decimal"
      value={value}
      onChange={onChange}
      aria-label={ariaLabel}
      placeholder={placeholder}
      className={`rounded-xl border border-oat/75 bg-cream/65 px-2.5 py-1.5 text-right text-xs tabular-nums text-ink outline-none transition placeholder:text-ink-muted/55 focus:border-taupe focus:bg-paper ${className}`}
    />
  )
}

export function TextInput({ value, onChange, ariaLabel, placeholder = '', className = '' }) {
  return (
    <input
      type="text"
      value={value}
      onChange={onChange}
      aria-label={ariaLabel}
      placeholder={placeholder}
      className={`rounded-xl border border-oat/75 bg-cream/65 px-2.5 py-1.5 text-xs text-ink outline-none transition placeholder:text-ink-muted/60 focus:border-taupe focus:bg-paper ${className}`}
    />
  )
}

export function PillButton({ onClick, children, tone = 'bg-sage/80 hover:bg-sage', type = 'button', dataAction }) {
  return (
    <button
      type={type}
      data-action={dataAction}
      onClick={onClick}
      className={`shrink-0 rounded-full px-3.5 py-1.5 text-[11px] font-medium text-ink transition ${tone}`}
    >
      {children}
    </button>
  )
}

export function ChecklistBlock({ title, items = [], onChange, placeholder = 'Add item…', tone = 'bg-paper', addLabel = '+ Add' }) {
  const [draft, setDraft] = useState('')
  const doneCount = items.filter((i) => i.done).length

  const handleAdd = (e) => {
    e.preventDefault()
    const trimmed = draft.trim()
    if (!trimmed) return
    onChange([...items, { id: createId(), text: trimmed, done: false }], true)
    setDraft('')
  }

  const handleToggle = (id) => {
    onChange(items.map((i) => (i.id === id ? { ...i, done: !i.done } : i)), true)
  }

  const handleUpdate = (id, text) => {
    onChange(items.map((i) => (i.id === id ? { ...i, text } : i)), false)
  }

  const handleRemove = (id) => {
    onChange(items.filter((i) => i.id !== id), true)
  }

  return (
    <div className={`flex flex-col rounded-3xl border border-oat/80 p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)] ${tone}`}>
      {title && (
        <div className="mb-3 flex items-baseline justify-between border-b border-oat/60 pb-2">
          <h3 className="font-serif text-xl font-normal text-ink">{title}</h3>
          <span className="text-[11px] font-medium text-ink-muted">
            {doneCount}/{items.length}
          </span>
        </div>
      )}

      <div className="flex-1 space-y-1.5">
        {items.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-oat bg-paper/55 px-3 py-4 text-center text-xs italic text-ink-muted">
            No items yet
          </p>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className={`flex items-center gap-2 rounded-2xl border px-2.5 py-2 transition ${
                item.done ? 'border-sage bg-sage/35' : 'border-oat/70 bg-paper/90 focus-within:border-taupe'
              }`}
            >
              <CheckboxCircle
                size="sm"
                checked={item.done}
                onChange={() => handleToggle(item.id)}
                ariaLabel={`Toggle ${item.text || 'item'}`}
              />
              <input
                type="text"
                value={item.text}
                onChange={(e) => handleUpdate(item.id, e.target.value)}
                aria-label={`${title || 'Checklist'} item`}
                className={`min-w-0 flex-1 bg-transparent text-xs outline-none ${
                  item.done ? 'text-ink-soft line-through' : 'text-ink'
                }`}
              />
              <DeleteBtn onClick={() => handleRemove(item.id)} ariaLabel={`Delete ${item.text || 'item'}`} />
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleAdd} className="mt-3 flex gap-2 border-t border-oat/50 pt-3">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={placeholder}
          aria-label={`Add item to ${title || 'checklist'}`}
          className="min-w-0 flex-1 rounded-xl border border-oat/80 bg-paper/90 px-3 py-1.5 text-xs text-ink outline-none transition placeholder:text-ink-muted/65 focus:border-taupe focus:bg-paper"
        />
        <PillButton type="submit" tone="bg-paper shadow-xs hover:bg-sage/65">
          {addLabel}
        </PillButton>
      </form>
    </div>
  )
}
