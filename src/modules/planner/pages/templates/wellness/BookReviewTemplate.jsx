import { createId, usePlannerStorage } from '../../../hooks/usePlannerStorage'
import { DeleteBtn, PillButton, StarRating, TextInput, TplCard } from '../shared'

function createReview() {
  return {
    id: createId(),
    title: '',
    author: '',
    rating: 0,
    about: '',
    favourites: '',
    lines: '',
    takeaway: '',
  }
}

export default function BookReviewTemplate({ slug }) {
  const [reviews, setReviews] = usePlannerStorage(`template-${slug}`, () => [createReview()])
  const list = Array.isArray(reviews) ? reviews : []

  const addReview = () => setReviews((prev) => [...(Array.isArray(prev) ? prev : []), createReview()], { immediate: true })
  const updateReview = (id, patch, immediate = false) =>
    setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)), { immediate })
  const removeReview = (id) => setReviews((prev) => prev.filter((r) => r.id !== id), { immediate: true })

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-xs text-ink-soft">Capture reflections, favourite parts, and quotes worth remembering.</p>
        <PillButton onClick={addReview}>+ New review</PillButton>
      </div>

      {list.length === 0 ? (
        <TplCard><p className="py-6 text-center text-xs italic text-ink-muted">No book reviews yet.</p></TplCard>
      ) : (
        list.map((rev, idx) => (
          <TplCard
            key={rev.id}
            title={`Review ${idx + 1}${rev.title ? ` · ${rev.title}` : ''}`}
            tone={idx % 2 === 0 ? 'bg-paper' : 'bg-lavender/20'}
            action={
              <div className="flex items-center gap-3">
                <StarRating value={rev.rating ?? 0} onChange={(rating) => updateReview(rev.id, { rating }, true)} />
                <DeleteBtn onClick={() => removeReview(rev.id)} ariaLabel="Delete review" />
              </div>
            }
          >
            <div className="mb-4 grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">Title</span>
                <TextInput value={rev.title} onChange={(e) => updateReview(rev.id, { title: e.target.value })} ariaLabel="Book title" placeholder="Book title…" className="w-full font-serif text-lg" />
              </label>
              <label className="block space-y-1">
                <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">Author</span>
                <TextInput value={rev.author} onChange={(e) => updateReview(rev.id, { author: e.target.value })} ariaLabel="Author" placeholder="Author name…" className="w-full" />
              </label>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {[
                { key: 'about', label: 'What it was about', placeholder: 'Short summary…' },
                { key: 'favourites', label: 'Favourite parts', placeholder: 'Chapters, scenes, or ideas…' },
                { key: 'lines', label: 'Lines to remember', placeholder: 'Quotes that stayed with you…' },
                { key: 'takeaway', label: 'Takeaway', placeholder: 'What will you carry forward?' },
              ].map((field) => (
                <label key={field.key} className="block space-y-1">
                  <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">{field.label}</span>
                  <textarea
                    rows={4}
                    value={rev[field.key] ?? ''}
                    onChange={(e) => updateReview(rev.id, { [field.key]: e.target.value })}
                    placeholder={field.placeholder}
                    className="w-full resize-y rounded-2xl border border-oat/75 bg-cream/65 p-3 text-xs leading-relaxed text-ink outline-none focus:border-taupe focus:bg-paper"
                  />
                </label>
              ))}
            </div>
          </TplCard>
        ))
      )}
    </div>
  )
}
