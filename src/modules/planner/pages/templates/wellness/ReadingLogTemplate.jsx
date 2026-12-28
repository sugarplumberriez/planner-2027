import { useState } from 'react'
import { createId, usePlannerStorage } from '../../../hooks/usePlannerStorage'
import { DeleteBtn, PillButton, StarRating, TextInput, TplCard } from '../shared'

export default function ReadingLogTemplate({ slug }) {
  const [books, setBooks] = usePlannerStorage(`template-${slug}`, [])
  const [filterStatus, setFilterStatus] = useState('all')
  const list = Array.isArray(books) ? books : []

  const filtered = filterStatus === 'all' ? list : list.filter((b) => b.status === filterStatus)

  const addBook = () => {
    setBooks(
      (prev) => [
        ...(Array.isArray(prev) ? prev : []),
        {
          id: createId(),
          title: '',
          author: '',
          status: filterStatus === 'all' ? 'reading' : filterStatus,
          started: '',
          finished: '',
          rating: 0,
        },
      ],
      { immediate: true },
    )
  }

  const updateBook = (id, field, value, immediate = false) =>
    setBooks((prev) => prev.map((b) => (b.id === id ? { ...b, [field]: value } : b)), { immediate })

  const removeBook = (id) => setBooks((prev) => prev.filter((b) => b.id !== id), { immediate: true })

  return (
    <TplCard
      title="Reading log"
      subtitle="Track every book you read, are reading, or want to read next."
      action={
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            aria-label="Filter books by status"
            className="rounded-full border border-oat bg-cream px-3 py-1.5 text-xs text-ink outline-none focus:border-taupe"
          >
            <option value="all">All statuses ({list.length})</option>
            <option value="reading">Reading</option>
            <option value="finished">Finished</option>
            <option value="wishlist">Wishlist</option>
          </select>
          <PillButton onClick={addBook}>+ Add book</PillButton>
        </div>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-xs">
          <thead>
            <tr className="border-b border-oat/70 text-[10px] font-medium uppercase tracking-[0.12em] text-ink-muted">
              <th className="pb-2 pr-2">Title</th>
              <th className="w-40 pb-2 px-1">Author</th>
              <th className="w-28 pb-2 px-1">Status</th>
              <th className="w-32 pb-2 px-1">Started</th>
              <th className="w-32 pb-2 px-1">Finished</th>
              <th className="w-28 pb-2 px-1">Rating</th>
              <th className="w-8 pb-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-oat/45">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center italic text-ink-muted">No books logged yet</td>
              </tr>
            ) : (
              filtered.map((book) => (
                <tr key={book.id}>
                  <td className="py-2 pr-2">
                    <TextInput value={book.title} onChange={(e) => updateBook(book.id, 'title', e.target.value)} ariaLabel="Book title" placeholder="Book title…" className="w-full font-medium" />
                  </td>
                  <td className="py-2 px-1">
                    <TextInput value={book.author} onChange={(e) => updateBook(book.id, 'author', e.target.value)} ariaLabel="Author" placeholder="Author name" className="w-full" />
                  </td>
                  <td className="py-2 px-1">
                    <select
                      value={book.status}
                      onChange={(e) => updateBook(book.id, 'status', e.target.value, true)}
                      aria-label="Reading status"
                      className="w-full rounded-xl border border-oat/75 bg-cream/65 px-2 py-1.5 text-xs text-ink outline-none focus:border-taupe"
                    >
                      <option value="reading">Reading</option>
                      <option value="finished">Finished</option>
                      <option value="wishlist">Wishlist</option>
                    </select>
                  </td>
                  <td className="py-2 px-1">
                    <input type="date" value={book.started} onChange={(e) => updateBook(book.id, 'started', e.target.value, true)} aria-label="Started date" className="w-full rounded-xl border border-oat/75 bg-cream/65 px-2 py-1.5 text-xs text-ink outline-none focus:border-taupe" />
                  </td>
                  <td className="py-2 px-1">
                    <input type="date" value={book.finished} onChange={(e) => updateBook(book.id, 'finished', e.target.value, true)} aria-label="Finished date" className="w-full rounded-xl border border-oat/75 bg-cream/65 px-2 py-1.5 text-xs text-ink outline-none focus:border-taupe" />
                  </td>
                  <td className="py-2 px-1">
                    <StarRating value={book.rating ?? 0} onChange={(r) => updateBook(book.id, 'rating', r, true)} />
                  </td>
                  <td className="py-2 text-right">
                    <DeleteBtn onClick={() => removeBook(book.id)} ariaLabel="Delete book" />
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
