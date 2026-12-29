import { MONTHS_2027 } from '../../planner/data/calendar2027.ts'
import { createId } from '../../planner/hooks/usePlannerStorage'

export const HABITS_LIST_KEY = 'dashboard-habits-list'
export const MONTH_HABITS_DATA_PREFIX = 'dashboard-planner-'
export const MONTH_HABITS_DATA_SUFFIX = '-habits-data'
export const LEGACY_MONTH_HABITS_SUFFIX = '-habits'
export const ANNUAL_HABIT_KEY = 'dashboard-planner-habit-annual'

export function getMonthHabitsDataKey(monthSlug) {
  return `${MONTH_HABITS_DATA_PREFIX}${monthSlug}${MONTH_HABITS_DATA_SUFFIX}`
}

function readRawJSON(fullKey, fallback) {
  try {
    const raw = window.localStorage.getItem(fullKey)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function writeRawJSON(fullKey, value) {
  try {
    window.localStorage.setItem(fullKey, JSON.stringify(value))
  } catch {
    // Ignore storage quota / unavailability errors
  }
}

function normalizeHabitList(raw) {
  if (!Array.isArray(raw)) return []
  return raw
    .map((item) => {
      if (typeof item === 'string') {
        const trimmed = item.trim()
        return trimmed ? { id: createId(), name: trimmed } : null
      }
      if (item && typeof item === 'object' && item.id) {
        return { id: String(item.id), name: String(item.name ?? '') }
      }
      return null
    })
    .filter(Boolean)
}

/**
 * One-time safe migration from legacy per-month `dashboard-planner-{month}-habits`
 * arrays into centralized `dashboard-habits-list` + `dashboard-planner-{month}-habits-data`.
 */
export function ensureHabitsMigrated() {
  const existingListRaw = window.localStorage.getItem(HABITS_LIST_KEY)
  if (existingListRaw !== null) return

  const byName = new Map()
  const migratedList = []
  let foundAnyLegacy = false

  for (const month of MONTHS_2027) {
    const legacyKey = `${MONTH_HABITS_DATA_PREFIX}${month.slug}${LEGACY_MONTH_HABITS_SUFFIX}`
    const legacyRows = readRawJSON(legacyKey, null)
    if (!Array.isArray(legacyRows) || legacyRows.length === 0) continue

    foundAnyLegacy = true
    const monthData = {}

    for (const row of legacyRows) {
      if (!row || typeof row !== 'object') continue
      const name = String(row.name ?? '').trim()
      const keyName = name.toLowerCase() || row.id
      let habitId = byName.get(keyName)
      if (!habitId) {
        habitId = row.id ? String(row.id) : createId()
        byName.set(keyName, habitId)
        migratedList.push({ id: habitId, name: name || 'Untitled habit' })
      }
      if (row.days && typeof row.days === 'object') {
        const cleanedDays = {}
        Object.entries(row.days).forEach(([dateISO, val]) => {
          if (val) cleanedDays[dateISO] = true
        })
        if (Object.keys(cleanedDays).length > 0) {
          monthData[habitId] = { ...(monthData[habitId] ?? {}), ...cleanedDays }
        }
      }
    }

    if (Object.keys(monthData).length > 0) {
      const dataKey = getMonthHabitsDataKey(month.slug)
      const current = readRawJSON(dataKey, {})
      writeRawJSON(dataKey, { ...current, ...monthData })
    }
  }

  if (foundAnyLegacy) {
    writeRawJSON(HABITS_LIST_KEY, migratedList)
  }
}

export function readHabitsList() {
  ensureHabitsMigrated()
  return normalizeHabitList(readRawJSON(HABITS_LIST_KEY, []))
}

export function writeHabitsList(list) {
  const normalized = normalizeHabitList(list)
  writeRawJSON(HABITS_LIST_KEY, normalized)
  return normalized
}

export function readMonthHabitsData(monthSlug) {
  ensureHabitsMigrated()
  const raw = readRawJSON(getMonthHabitsDataKey(monthSlug), {})
  return raw && typeof raw === 'object' ? raw : {}
}

export function writeMonthHabitsData(monthSlug, data) {
  writeRawJSON(getMonthHabitsDataKey(monthSlug), data && typeof data === 'object' ? data : {})
}

export function addHabitToCentralList(name) {
  const trimmed = String(name ?? '').trim()
  if (!trimmed) return readHabitsList()
  const current = readHabitsList()
  const next = [...current, { id: createId(), name: trimmed }]
  return writeHabitsList(next)
}

export function renameHabitInCentralList(habitId, nextName) {
  const current = readHabitsList()
  const next = current.map((h) => (h.id === habitId ? { ...h, name: nextName } : h))
  return writeHabitsList(next)
}

export function deleteHabitFromCentralList(habitId) {
  const current = readHabitsList()
  const next = current.filter((h) => h.id !== habitId)
  return writeHabitsList(next)
}

export function toggleMonthHabitDay(monthSlug, habitId, dateISO) {
  const current = readMonthHabitsData(monthSlug)
  const habitDays = { ...(current[habitId] ?? {}) }
  if (habitDays[dateISO]) {
    delete habitDays[dateISO]
  } else {
    habitDays[dateISO] = true
  }
  const next = { ...current, [habitId]: habitDays }
  writeMonthHabitsData(monthSlug, next)
  return next
}

/**
 * Collect every habit's checked dates across all 12 months into { [habitId]: { [dateISO]: true } }.
 */
export function readAllYearHabitChecks() {
  ensureHabitsMigrated()
  const combined = {}

  for (const month of MONTHS_2027) {
    const monthData = readMonthHabitsData(month.slug)
    for (const [habitId, daysMap] of Object.entries(monthData)) {
      if (!daysMap || typeof daysMap !== 'object') continue
      if (!combined[habitId]) combined[habitId] = {}
      for (const [dateISO, checked] of Object.entries(daysMap)) {
        if (checked) combined[habitId][dateISO] = true
      }
    }
  }

  return combined
}

export function readAnnualFocusHabit() {
  const raw = readRawJSON(ANNUAL_HABIT_KEY, null)
  if (!raw || typeof raw !== 'object') return null
  const name = typeof raw.name === 'string' ? raw.name.trim() : ''
  const days = raw.days && typeof raw.days === 'object' ? raw.days : {}
  const hasDays = Object.values(days).some(Boolean)
  if (!name && !hasDays) return null
  return { name: name || 'Annual focus habit', days }
}
