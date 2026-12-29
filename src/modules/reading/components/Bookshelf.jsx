import { useState } from 'react'
import { getContrastTextColor, getSpineHeightPx, lightenHex } from '../constants'

const ITEMS_PER_SHELF = 12

function NewsletterIcon({ color }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className="h-3 w-3 shrink-0"
      fill="none"
      stroke={color}
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="3" width="12" height="10" rx="1.5" />
      <path d="M2.5 4.2 8 8.3l5.5-4.1" />
    </svg>
  )
}

function ShelfSpine({ entry, onSelect }) {
  const [hovered, setHovered] = useState(false)
  const isSubstack = entry.type === 'substack'
  const heightPx = getSpineHeightPx(entry.spineHeight)
  const displayHeight = isSubstack ? Math.max(122, heightPx - 10) : heightPx
  const bg = isSubstack ? lightenHex(entry.spineColor, 0.58) : entry.spineColor
  const textColor = isSubstack ? '#3e3731' : getContrastTextColor(entry.spineColor)
  const borderAccent = isSubstack ? entry.spineColor : 'rgba(62,55,49,0.22)'

  return (
    <div
      className="relative flex flex-col items-center justify-end"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Floating hover tooltip */}
      {hovered && (
        <div className="pointer-events-none absolute -top-2 z-30 w-44 -translate-y-full rounded-2xl border border-oat bg-paper px-3 py-2 text-left shadow-[0_10px_28px_rgba(62,55,49,0.18)]">
          <p className="line-clamp-2 text-xs font-semibold leading-snug text-ink">
            {entry.title}
          </p>
          {entry.author && (
            <p className="mt-0.5 truncate text-[10px] text-ink-soft">{entry.author}</p>
          )}
          <div className="mt-1 flex items-center justify-between text-[10px]">
            <span className="capitalize text-ink-muted">
              {isSubstack ? 'Substack' : entry.type}
            </span>
            {entry.rating > 0 ? (
              <span className="tracking-tight text-[#c49245]">
                {'★'.repeat(entry.rating)}
                <span className="text-oat">{'★'.repeat(5 - entry.rating)}</span>
              </span>
            ) : (
              <span className="text-ink-muted">Unrated</span>
            )}
          </div>
        </div>
      )}

      <button
        type="button"
        data-shelf-entry={entry.id}
        data-entry-type={entry.type}
        onClick={() => onSelect(entry)}
        aria-label={`Open ${entry.title}${entry.author ? ` by ${entry.author}` : ''}`}
        className={`group relative flex flex-col items-center justify-between overflow-hidden rounded-t-[5px] rounded-b-[2px] border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-sage-deep/60 ${
          isSubstack ? 'w-[52px]' : 'w-[42px]'
        } ${
          hovered
            ? '-translate-y-3 scale-[1.03] shadow-[0_12px_20px_rgba(40,30,20,0.28)]'
            : 'shadow-[2px_4px_10px_rgba(40,30,20,0.18)]'
        }`}
        style={{
          height: `${displayHeight}px`,
          backgroundColor: bg,
          borderColor: borderAccent,
          backgroundImage: isSubstack
            ? 'linear-gradient(90deg, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0.1) 20%, rgba(62,55,49,0.04) 100%)'
            : 'linear-gradient(90deg, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0.04) 22%, rgba(0,0,0,0.02) 78%, rgba(0,0,0,0.18) 100%)',
        }}
      >
        {/* Top spine band or Substack newsletter badge */}
        {isSubstack ? (
          <div
            className="mt-1.5 flex items-center gap-0.5 rounded-full border px-1.5 py-0.5"
            style={{
              backgroundColor: 'rgba(255,253,249,0.85)',
              borderColor: entry.spineColor,
            }}
          >
            <NewsletterIcon color="#3e3731" />
          </div>
        ) : (
          <span
            className="mt-2 h-[2px] w-full opacity-30"
            style={{ backgroundColor: textColor }}
            aria-hidden="true"
          />
        )}

        {/* Vertical rotated title */}
        <span
          className="my-1.5 max-h-[115px] overflow-hidden text-ellipsis whitespace-nowrap px-0.5 text-[10px] font-semibold tracking-wide"
          style={{
            writingMode: 'vertical-rl',
            transform: 'rotate(180deg)',
            color: textColor,
          }}
        >
          {entry.title}
        </span>

        {/* Bottom spine accent / star mark */}
        <div className="mb-1.5 flex flex-col items-center gap-1">
          {!isSubstack && (
            <span
              className="h-[2px] w-6 rounded-full opacity-30"
              style={{ backgroundColor: textColor }}
              aria-hidden="true"
            />
          )}
          {entry.rating > 0 && (
            <span
              className="text-[8px] leading-none opacity-85"
              style={{ color: isSubstack ? '#b88332' : textColor }}
              aria-hidden="true"
            >
              ★{entry.rating}
            </span>
          )}
        </div>
      </button>
    </div>
  )
}

export default function Bookshelf({ finishedEntries, readingCount, wishlistCount, onSelectEntry, onJumpToList }) {
  // Dynamically split into shelf rows (minimum 1 shelf plank)
  const shelfRows = []
  if (finishedEntries.length === 0) {
    shelfRows.push([])
  } else {
    for (let i = 0; i < finishedEntries.length; i += ITEMS_PER_SHELF) {
      shelfRows.push(finishedEntries.slice(i, i + ITEMS_PER_SHELF))
    }
  }

  return (
    <section className="space-y-3">
      {/* Wooden bookcase frame */}
      <div
        className="overflow-hidden rounded-3xl border-[3px] border-[#b79674] p-4 shadow-[0_12px_36px_rgba(62,55,49,0.12)] sm:p-5"
        style={{
          background:
            'repeating-linear-gradient(90deg, rgba(160,122,84,0.08) 0px, rgba(160,122,84,0.08) 2px, transparent 2px, transparent 14px), linear-gradient(180deg, #d7bc9d 0%, #c8a886 100%)',
        }}
      >
        <div className="space-y-5">
          {shelfRows.map((rowItems, shelfIdx) => (
            <div key={shelfIdx} className="relative">
              {/* Recessed interior compartment */}
              <div
                className="relative flex min-h-[208px] flex-wrap items-end justify-start gap-2 rounded-t-xl px-5 pt-7 pb-0 sm:gap-2.5 sm:px-7"
                style={{
                  background:
                    'linear-gradient(180deg, #e9dcc9 0%, #f1e7d7 68%, #e4d5bf 100%)',
                  boxShadow: 'inset 0 12px 24px rgba(92,69,46,0.14), inset 6px 0 14px rgba(92,69,46,0.06), inset -6px 0 14px rgba(92,69,46,0.06)',
                }}
              >
                {rowItems.length === 0 ? (
                  <div className="flex h-[170px] w-full flex-col items-center justify-center text-center">
                    <p className="font-serif text-2xl italic text-[#7a634b]">
                      Your bookshelf is waiting for its first finished read
                    </p>
                    <p className="mt-1 text-xs text-[#8f7860]">
                      Add a book, novel, or Substack essay with status “Finished” to place it here.
                    </p>
                  </div>
                ) : (
                  rowItems.map((entry) => (
                    <ShelfSpine key={entry.id} entry={entry} onSelect={onSelectEntry} />
                  ))
                )}
              </div>

              {/* Wooden shelf plank */}
              <div
                className="relative h-5 w-full rounded-b-sm border-t border-[#e8d2b5]"
                style={{
                  background:
                    'linear-gradient(180deg, #cba983 0%, #b38f6a 55%, #9a7856 100%)',
                  boxShadow: '0 6px 12px rgba(56,41,28,0.22)',
                }}
                aria-hidden="true"
              >
                <span className="absolute right-3 top-1 text-[9px] font-medium uppercase tracking-[0.14em] text-[#f9efe0]/70">
                  Shelf {shelfIdx + 1}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Caption below bookshelf */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-ink-soft">
        <p>
          Showing <strong className="font-medium text-ink">{finishedEntries.length}</strong>{' '}
          finished {finishedEntries.length === 1 ? 'read' : 'reads'} on the shelf.{' '}
          <button
            type="button"
            onClick={onJumpToList}
            className="font-medium text-sage-deep underline decoration-sage-deep/40 underline-offset-2 transition hover:text-ink"
          >
            {readingCount} currently reading · {wishlistCount} on wishlist — view below ↓
          </button>
        </p>
        <div className="flex items-center gap-3 text-[11px] text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3.5 w-2.5 rounded-[2px] bg-[#7f9878]" />
            Book / Novel
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3.5 w-3.5 rounded-[2px] border border-[#7494aa] bg-[#e2ebf1]" />
            Substack booklet
          </span>
        </div>
      </div>
    </section>
  )
}
