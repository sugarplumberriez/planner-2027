import { createId, usePlannerStorage } from '../../../hooks/usePlannerStorage'
import { CheckboxCircle, DeleteBtn, PillButton, StarRating, TextInput, TplCard } from '../shared'

export default function MoviesSeriesTemplate({ slug }) {
  const [rows, setRows] = usePlannerStorage(`template-${slug}`, [])
  const list = Array.isArray(rows) ? rows : []

  const addRow = () => {
    setRows(
      (prev) => [
        ...(Array.isArray(prev) ? prev : []),
        { id: createId(), title: '', type: 'movie', where: '', watched: false, rating: 0, thoughts: '' },
      ],
      { immediate: true },
    )
  }

  const updateRow = (id, field, value, immediate = false) =>
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)), { immediate })

  const removeRow = (id) => setRows((prev) => prev.filter((r) => r.id !== id), { immediate: true })

  return (
    <TplCard
      title="Movies & series"
      subtitle="Keep a calm watchlist and record your favourites."
      action={<PillButton onClick={addRow}>+ Add title</PillButton>}
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] text-left text-xs">
          <thead>
            <tr className="border-b border-oat/70 text-[10px] font-medium uppercase tracking-[0.12em] text-ink-muted">
              <th className="w-14 pb-2 text-center">Seen</th>
              <th className="pb-2 pr-2">Title</th>
              <th className="w-28 pb-2 px-1">Type</th>
              <th className="w-32 pb-2 px-1">Where</th>
              <th className="w-28 pb-2 px-1">Rating</th>
              <th className="w-48 pb-2 px-1">Thoughts</th>
              <th className="w-8 pb-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-oat/45">
            {list.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center italic text-ink-muted">No movies or series added yet</td>
              </tr>
            ) : (
              list.map((row) => (
                <tr key={row.id} className={row.watched ? 'bg-sage/15' : ''}>
                  <td className="py-2 text-center">
                    <CheckboxCircle
                      checked={Boolean(row.watched)}
                      onChange={() => updateRow(row.id, 'watched', !row.watched, true)}
                      ariaLabel={`Mark ${row.title || 'title'} watched`}
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <TextInput value={row.title} onChange={(e) => updateRow(row.id, 'title', e.target.value)} ariaLabel="Title" placeholder="Title…" className="w-full font-medium" />
                  </td>
                  <td className="py-2 px-1">
                    <select
                      value={row.type}
                      onChange={(e) => updateRow(row.id, 'type', e.target.value, true)}
                      aria-label="Type"
                      className="w-full rounded-xl border border-oat/75 bg-cream/65 px-2 py-1.5 text-xs text-ink outline-none focus:border-taupe"
                    >
                      <option value="movie">Movie</option>
                      <option value="series">Series</option>
                    </select>
                  </td>
                  <td className="py-2 px-1">
                    <TextInput value={row.where} onChange={(e) => updateRow(row.id, 'where', e.target.value)} ariaLabel="Where to watch" placeholder="Netflix, Cinema…" className="w-full" />
                  </td>
                  <td className="py-2 px-1">
                    <StarRating value={row.rating ?? 0} onChange={(r) => updateRow(row.id, 'rating', r, true)} />
                  </td>
                  <td className="py-2 px-1">
                    <TextInput value={row.thoughts} onChange={(e) => updateRow(row.id, 'thoughts', e.target.value)} ariaLabel="Thoughts" placeholder="Quick thoughts…" className="w-full" />
                  </td>
                  <td className="py-2 text-right">
                    <DeleteBtn onClick={() => removeRow(row.id)} ariaLabel="Delete entry" />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </TplCard>
  )
}
