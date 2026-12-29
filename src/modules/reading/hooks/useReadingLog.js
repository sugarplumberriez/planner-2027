import { useCallback, useMemo, useState } from 'react'
import {
  READING_STORAGE_KEY,
  createReadingId,
  randomSpineColor,
  randomSpineHeight,
} from '../constants'

function readEntries() {
  try {
    const raw = window.localStorage.getItem(READING_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.map((entry) => ({
      id: entry.id ?? createReadingId(),
      title: String(entry.title ?? ''),
      author: String(entry.author ?? ''),
      type: ['book', 'novel', 'substack'].includes(entry.type) ? entry.type : 'book',
      status: ['wishlist', 'reading', 'finished'].includes(entry.status) ? entry.status : 'wishlist',
      rating: typeof entry.rating === 'number' ? Math.max(0, Math.min(5, entry.rating)) : 0,
      startedDate: String(entry.startedDate ?? ''),
      finishedDate: String(entry.finishedDate ?? ''),
      spineColor: String(entry.spineColor || randomSpineColor()),
      spineHeight: ['short', 'medium', 'tall'].includes(entry.spineHeight)
        ? entry.spineHeight
        : 'medium',
      notes: String(entry.notes ?? ''),
      favouriteQuote: String(entry.favouriteQuote ?? ''),
      substackUrl: String(entry.substackUrl ?? ''),
      createdAt: entry.createdAt ?? new Date().toISOString(),
    }))
  } catch {
    return []
  }
}

function writeEntries(entries) {
  try {
    window.localStorage.setItem(READING_STORAGE_KEY, JSON.stringify(entries))
  } catch {
    // Ignore storage quota errors
  }
}

export function useReadingLog() {
  const [entries, setEntries] = useState(() => readEntries())

  const commit = useCallback((updater) => {
    setEntries((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      writeEntries(next)
      return next
    })
  }, [])

  const addEntry = useCallback(
    (payload) => {
      const entry = {
        id: createReadingId(),
        title: payload.title.trim(),
        author: (payload.author ?? '').trim(),
        type: payload.type ?? 'book',
        status: payload.status ?? 'wishlist',
        rating: payload.status === 'finished' ? Number(payload.rating ?? 0) : 0,
        startedDate: payload.startedDate ?? '',
        finishedDate: payload.status === 'finished' ? payload.finishedDate ?? '' : '',
        spineColor: payload.spineColor || randomSpineColor(),
        spineHeight: payload.spineHeight || randomSpineHeight(),
        notes: payload.notes ?? '',
        favouriteQuote: payload.favouriteQuote ?? '',
        substackUrl: payload.type === 'substack' ? (payload.substackUrl ?? '').trim() : '',
        createdAt: new Date().toISOString(),
      }
      commit((prev) => [...prev, entry])
      return entry
    },
    [commit],
  )

  const updateEntry = useCallback(
    (id, payload) => {
      commit((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item
          const nextStatus = payload.status ?? item.status
          const nextType = payload.type ?? item.type
          return {
            ...item,
            ...payload,
            title: (payload.title ?? item.title).trim(),
            author: (payload.author ?? item.author).trim(),
            type: nextType,
            status: nextStatus,
            rating: nextStatus === 'finished' ? Number(payload.rating ?? item.rating ?? 0) : 0,
            finishedDate: nextStatus === 'finished' ? (payload.finishedDate ?? item.finishedDate ?? '') : '',
            substackUrl: nextType === 'substack' ? (payload.substackUrl ?? item.substackUrl ?? '').trim() : '',
          }
        }),
      )
    },
    [commit],
  )

  const deleteEntry = useCallback(
    (id) => {
      commit((prev) => prev.filter((item) => item.id !== id))
    },
    [commit],
  )

  const stats = useMemo(() => {
    const finished = entries.filter((e) => e.status === 'finished')
    const reading = entries.filter((e) => e.status === 'reading')
    const wishlist = entries.filter((e) => e.status === 'wishlist')
    const novelsFinished = finished.filter((e) => e.type === 'novel').length
    const substackFinished = finished.filter((e) => e.type === 'substack').length
    const booksFinished = finished.filter((e) => e.type === 'book').length
    const rated = finished.filter((e) => e.rating > 0)
    const avgRating =
      rated.length > 0 ? rated.reduce((sum, e) => sum + e.rating, 0) / rated.length : null

    return {
      totalFinished: finished.length,
      booksFinished,
      novelsFinished,
      substackFinished,
      readingCount: reading.length,
      wishlistCount: wishlist.length,
      avgRating,
      finished,
      reading,
      wishlist,
    }
  }, [entries])

  return { entries, stats, addEntry, updateEntry, deleteEntry }
}
