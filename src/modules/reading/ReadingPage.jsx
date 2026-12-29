import { useRef, useState } from 'react'
import { useReadingLog } from './hooks/useReadingLog'
import Bookshelf from './components/Bookshelf'
import ReadingEntryModal from './components/ReadingEntryModal'
import ReadingListSection from './components/ReadingListSection'

export default function ReadingPage() {
  const { entries, stats, addEntry, updateEntry, deleteEntry } = useReadingLog()
  const [modalOpen, setModalOpen] = useState(false)
  const [editingEntry, setEditingEntry] = useState(null)
  const listSectionRef = useRef(null)

  const openAddModal = () => {
    setEditingEntry(null)
    setModalOpen(true)
  }

  const openEditModal = (entry) => {
    setEditingEntry(entry)
    setModalOpen(true)
  }

  const handleSave = (form) => {
    if (editingEntry?.id) {
      updateEntry(editingEntry.id, form)
    } else {
      addEntry(form)
    }
  }

  const scrollToList = () => {
    listSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-8 sm:py-12">
      <section className="space-y-8">
        {/* Header */}
        <header className="flex flex-col gap-4 border-b border-oat/70 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-muted">
              Module · Personal library
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-serif text-4xl font-normal tracking-tight text-ink sm:text-5xl">
                Reading Log
              </h1>
              <span className="rounded-full bg-lavender/80 px-3 py-1 text-xs font-medium text-ink-soft">
                {entries.length} {entries.length === 1 ? 'entry' : 'entries'}
              </span>
            </div>
            <p className="max-w-2xl text-sm leading-relaxed text-ink-soft">
              Every finished book, novel, or Substack essay takes its place on your shelf. Click any
              spine to edit its color, height, notes, or rating.
            </p>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="shrink-0 rounded-full bg-sage px-5 py-2.5 text-xs font-medium text-ink shadow-[0_1px_2px_rgba(62,55,49,0.06)] transition hover:bg-sage/80"
          >
            + Add reading
          </button>
        </header>

        {/* Compact summary stats */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-2xl border border-oat/80 bg-paper px-4 py-3.5 shadow-[0_2px_12px_rgba(62,55,49,0.03)]">
            <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-ink-muted">
              Finished reads
            </p>
            <p className="mt-1 font-serif text-3xl tabular-nums text-ink">{stats.totalFinished}</p>
            <p className="text-[11px] text-ink-soft">{stats.booksFinished} non-fiction / books</p>
          </div>

          <div className="rounded-2xl border border-oat/80 bg-paper px-4 py-3.5 shadow-[0_2px_12px_rgba(62,55,49,0.03)]">
            <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-ink-muted">
              Novels read
            </p>
            <p className="mt-1 font-serif text-3xl tabular-nums text-ink">{stats.novelsFinished}</p>
            <p className="text-[11px] text-ink-soft">Fiction completed</p>
          </div>

          <div className="rounded-2xl border border-oat/80 bg-paper px-4 py-3.5 shadow-[0_2px_12px_rgba(62,55,49,0.03)]">
            <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-ink-muted">
              Substack essays
            </p>
            <p className="mt-1 font-serif text-3xl tabular-nums text-ink">
              {stats.substackFinished}
            </p>
            <p className="text-[11px] text-ink-soft">Newsletters read</p>
          </div>

          <div className="rounded-2xl border border-oat/80 bg-paper px-4 py-3.5 shadow-[0_2px_12px_rgba(62,55,49,0.03)]">
            <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-ink-muted">
              Average rating
            </p>
            <p className="mt-1 font-serif text-3xl tabular-nums text-ink">
              {stats.avgRating !== null ? (
                <>
                  {stats.avgRating.toFixed(1)}{' '}
                  <span className="text-xl text-[#c49245]">★</span>
                </>
              ) : (
                <span className="text-ink-muted">—</span>
              )}
            </p>
            <p className="text-[11px] text-ink-soft">Out of 5 stars</p>
          </div>
        </div>

        {/* Centerpiece interactive wooden bookshelf */}
        <Bookshelf
          finishedEntries={stats.finished}
          readingCount={stats.readingCount}
          wishlistCount={stats.wishlistCount}
          onSelectEntry={openEditModal}
          onJumpToList={scrollToList}
        />

        {/* Lower tabbed list / searchable sortable table */}
        <ReadingListSection
          entries={entries}
          onSelectEntry={openEditModal}
          sectionRef={listSectionRef}
        />
      </section>

      <ReadingEntryModal
        open={modalOpen}
        entry={editingEntry}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        onDelete={deleteEntry}
      />
    </main>
  )
}
