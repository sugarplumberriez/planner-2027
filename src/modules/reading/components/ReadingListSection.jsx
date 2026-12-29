import { useMemo, useState } from 'react'

const TABS = [
  { key: 'reading', label: 'Currently reading' },
  { key: 'wishlist', label: 'Wishlist' },
  { key: 'all', label: 'All' },
]

const STATUS_BADGES = {
  reading: 'bg-butter/75 text-ink',
  wishlist: 'bg-mist/75 text-ink-soft',
  finished: 'bg-sage/75 text-sage-deep',
}

export default function ReadingListSection({ entries, onSelectEntry, sectionRef }) {
  const [activeTab, setActiveTab] = useState('reading')
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('recent') // recent | title | rating

  const counts = useMemo(
    () => ({
      reading: entries.filter((e) => e.status === 'reading').length,
      wishlist: entries.filter((e) => e.status === 'wishlist').length,
      all: entries.length,
    }),
    [entries],
  )

  const filteredEntries = useMemo(() => {
    let list =
      activeTab === 'all' ? entries : entries.filter((e) => e.status === activeTab)

    const q = search.trim().toLowerCase()
    if (q) {
      list = list.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.author.toLowerCase().includes(q) ||
          e.type.toLowerCase().includes(q),
      )
    }

    const sorted = [...list]
    if (sortBy === 'title') {
      sorted.sort((a, b) => a.title.localeCompare(b.title))
    } else if (sortBy === 'rating') {
      sorted.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
    } else {
      sorted.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
    }
    return sorted
  }, [entries, activeTab, search, sortBy])

  return (
    <section
      ref={sectionRef}
      className="rounded-3xl border border-oat/80 bg-paper p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)] sm:p-6"
    >
      {/* Tabs + Search/Sort */}
      <div className="mb-5 flex flex-col gap-3 border-b border-oat/60 pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {TABS.map((tab) => {
            const active = activeTab === tab.key
            return (
              <button
                key={tab.key}
                type="button"
                data-reading-tab={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'bg-ink text-paper shadow-xs'
                    : 'border border-oat/80 bg-cream text-ink-soft hover:bg-sand hover:text-ink'
                }`}
              >
                {tab.label} ({counts[tab.key]})
              </button>
            )
          })}
        </div>

        {activeTab === 'all' && (
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title or author…"
              aria-label="Search reading list"
              className="w-52 rounded-full border border-oat bg-cream px-3.5 py-1.5 text-xs text-ink outline-none focus:border-taupe focus:bg-paper"
            />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort reading list"
              className="rounded-full border border-oat bg-cream px-3 py-1.5 text-xs text-ink outline-none focus:border-taupe"
            >
              <option value="recent">Sort: Recent</option>
              <option value="title">Sort: Title (A–Z)</option>
              <option value="rating">Sort: Rating (high–low)</option>
            </select>
          </div>
        )}
      </div>

      {/* Content */}
      {activeTab === 'all' ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead>
              <tr className="border-b border-oat/70 text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">
                <th className="pb-2.5 pr-3">Title</th>
                <th className="w-44 pb-2.5 px-2">Author</th>
                <th className="w-28 pb-2.5 px-2">Type</th>
                <th className="w-28 pb-2.5 px-2">Status</th>
                <th className="w-28 pb-2.5 pl-2 text-right">Rating</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-oat/45">
              {filteredEntries.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center italic text-ink-muted">
                    No matching reading entries found
                  </td>
                </tr>
              ) : (
                filteredEntries.map((entry) => (
                  <tr
                    key={entry.id}
                    onClick={() => onSelectEntry(entry)}
                    className="cursor-pointer transition hover:bg-cream/85"
                  >
                    <td className="py-3 pr-3 font-medium text-ink">
                      <span className="inline-flex items-center gap-2.5">
                        <span
                          className="h-4 w-2 shrink-0 rounded-[2px] border border-ink/10"
                          style={{ backgroundColor: entry.spineColor }}
                          aria-hidden="true"
                        />
                        <span>{entry.title}</span>
                      </span>
                    </td>
                    <td className="py-3 px-2 text-ink-soft">{entry.author || '—'}</td>
                    <td className="py-3 px-2 capitalize text-ink-soft">{entry.type}</td>
                    <td className="py-3 px-2">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-medium capitalize ${
                          STATUS_BADGES[entry.status] ?? 'bg-sand text-ink-soft'
                        }`}
                      >
                        {entry.status}
                      </span>
                    </td>
                    <td className="py-3 pl-2 text-right">
                      {entry.rating > 0 ? (
                        <span className="tracking-tight text-[#c49245]">
                          {'★'.repeat(entry.rating)}
                          <span className="text-oat">{'★'.repeat(5 - entry.rating)}</span>
                        </span>
                      ) : (
                        <span className="text-ink-muted">—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : filteredEntries.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-oat bg-cream/60 py-10 text-center text-xs italic text-ink-muted">
          {activeTab === 'reading'
            ? 'Nothing currently in progress. Pick a book from your wishlist or add a new read!'
            : 'Your wishlist is empty. Save books and essays you want to read next.'}
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredEntries.map((entry) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => onSelectEntry(entry)}
              className="group flex items-start gap-3.5 rounded-2xl border border-oat/80 bg-cream/65 p-4 text-left transition hover:-translate-y-0.5 hover:border-taupe hover:bg-paper"
            >
              <span
                className="h-12 w-3.5 shrink-0 rounded-sm border border-ink/15 shadow-xs"
                style={{ backgroundColor: entry.spineColor }}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-serif text-xl text-ink group-hover:text-sage-deep">
                  {entry.title}
                </p>
                <p className="truncate text-xs text-ink-soft">{entry.author || 'Unknown writer'}</p>
                <span className="mt-2 inline-flex rounded-full bg-paper px-2.5 py-0.5 text-[10px] font-medium capitalize text-ink-muted">
                  {entry.type}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
