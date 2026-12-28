import { useCallback, useEffect, useState } from 'react'
import PageShell, { SaveBadge } from '../components/PageShell'
import { MONTHS_2027 } from '../data/calendar2027'
import { createId, usePlannerStorage } from '../hooks/usePlannerStorage'

const MONTH_DOT_TONES = [
  'bg-blush',
  'bg-lavender',
  'bg-sage',
  'bg-mist',
  'bg-butter',
  'bg-sage',
  'bg-blush',
  'bg-butter',
  'bg-mist',
  'bg-sand',
  'bg-lavender',
  'bg-blush',
]

function MonthDatesCard({ month, dotTone, onSaveStateChange }) {
  const [items, setItems, { saveState }] = usePlannerStorage(`dates-${month.slug}`, [])
  const [draftTitle, setDraftTitle] = useState('')
  const [draftDate, setDraftDate] = useState('')

  useEffect(() => {
    onSaveStateChange?.(month.slug, saveState)
  }, [month.slug, saveState, onSaveStateChange])

  const handleAdd = (e) => {
    e.preventDefault()
    const trimmed = draftTitle.trim()
    if (!trimmed) return
    setItems(
      (prev) => [...prev, { id: createId(), title: trimmed, date: draftDate.trim() }],
      { immediate: true },
    )
    setDraftTitle('')
    setDraftDate('')
  }

  const handleUpdate = (id, field, nextVal) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, [field]: nextVal } : item)))
  }

  const handleRemove = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id), { immediate: true })
  }

  const sortedItems = items

  return (
    <div className="flex flex-col rounded-3xl border border-oat/80 bg-paper p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)]">
      <div className="mb-4 flex items-center justify-between border-b border-oat/60 pb-3">
        <div className="flex items-center gap-2.5">
          <span className={`h-2.5 w-2.5 rounded-full ${dotTone}`} aria-hidden="true" />
          <h2 className="font-serif text-2xl font-normal text-ink">{month.name}</h2>
        </div>
        <span className="text-[11px] font-medium text-ink-muted">
          {saveState === 'saving' ? 'Saving…' : `${sortedItems.length} ${sortedItems.length === 1 ? 'date' : 'dates'}`}
        </span>
      </div>

      <div className="flex-1 space-y-2">
        {sortedItems.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-oat bg-cream/60 px-3 py-4 text-center text-xs italic text-ink-muted">
            No important dates yet
          </p>
        ) : (
          sortedItems.map((item) => (
            <div
              key={item.id}
              className="group flex items-center gap-2 rounded-2xl border border-oat/70 bg-cream/70 px-2.5 py-2 transition focus-within:border-taupe"
            >
              <input
                type="text"
                value={item.date}
                onChange={(e) => handleUpdate(item.id, 'date', e.target.value)}
                placeholder="Day / Date"
                aria-label={`${month.name} date`}
                className="w-20 shrink-0 rounded-lg bg-paper px-2 py-1 text-[11px] font-medium text-ink-soft outline-none ring-0 placeholder:text-ink-muted/70 focus:bg-paper focus:text-ink"
              />
              <input
                type="text"
                value={item.title}
                onChange={(e) => handleUpdate(item.id, 'title', e.target.value)}
                placeholder="Title (birthday, holiday…)"
                aria-label={`${month.name} title`}
                className="min-w-0 flex-1 bg-transparent text-xs text-ink outline-none placeholder:text-ink-muted/70"
              />
              <button
                type="button"
                onClick={() => handleRemove(item.id)}
                aria-label={`Remove ${item.title || 'date'}`}
                className="shrink-0 rounded-full px-1.5 py-0.5 text-sm leading-none text-ink-muted opacity-60 transition hover:bg-blush/60 hover:text-blush-deep hover:opacity-100"
              >
                ×
              </button>
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleAdd} className="mt-4 flex flex-col gap-2 border-t border-oat/50 pt-3">
        <div className="flex gap-2">
          <input
            type="text"
            value={draftDate}
            onChange={(e) => setDraftDate(e.target.value)}
            placeholder="e.g. 14"
            aria-label={`New date in ${month.name}`}
            className="w-20 shrink-0 rounded-xl border border-oat/80 bg-cream px-2.5 py-1.5 text-xs text-ink outline-none transition placeholder:text-ink-muted/70 focus:border-taupe focus:bg-paper"
          />
          <input
            type="text"
            value={draftTitle}
            onChange={(e) => setDraftTitle(e.target.value)}
            placeholder="Event title…"
            aria-label={`New event title in ${month.name}`}
            className="min-w-0 flex-1 rounded-xl border border-oat/80 bg-cream px-2.5 py-1.5 text-xs text-ink outline-none transition placeholder:text-ink-muted/70 focus:border-taupe focus:bg-paper"
          />
        </div>
        <button
          type="submit"
          className="self-start rounded-full bg-sage/75 px-3.5 py-1.5 text-[11px] font-medium text-ink transition hover:bg-sage"
        >
          + Add date
        </button>
      </form>
    </div>
  )
}

export default function DatesPage() {
  const [savingMonths, setSavingMonths] = useState({})

  const handleSaveStateChange = useCallback((slug, state) => {
    setSavingMonths((prev) => {
      if (state === 'saving') {
        return prev[slug] ? prev : { ...prev, [slug]: true }
      }
      if (!prev[slug]) return prev
      const next = { ...prev }
      delete next[slug]
      return next
    })
  }, [])

  const status = Object.keys(savingMonths).length > 0 ? 'saving' : 'saved'

  return (
    <PageShell
      eyebrow="Section 03 · Calendar notes"
      title="Important dates"
      subtitle="Twelve monthly cards to record birthdays, anniversaries, holidays, and key appointments. Every change is saved automatically per month."
      badge="12 cards"
      accent="bg-blush/70"
      headerRight={<SaveBadge state={status} />}
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MONTHS_2027.map((month, idx) => (
          <MonthDatesCard
            key={month.slug}
            month={month}
            dotTone={MONTH_DOT_TONES[idx]}
            onSaveStateChange={handleSaveStateChange}
          />
        ))}
      </div>
    </PageShell>
  )
}
