export const YEAR = 2027

export interface DayData {
  date: string // "2027-01-01"
  dayOfYear: number // 1..365
  weekNumber: number // 1..53 (W1 = first week shown in January calendar, Monday-based)
  month: string // "january".."december"
  monthIndex: number // 0..11
  dayOfMonth: number // 1..31
  dayName: string // "Friday"
  isoWeekday: number // 1 (Mon) .. 7 (Sun)
  // Convenience fields used by existing planner views
  day: number // alias of dayOfMonth
  monthSlug: string // "jan".."dec"
  monthName: string // "January".."December"
  monthShort: string // "JAN".."DEC"
  dayShort: string // "Fri"
  dayInitial: string // "F"
  isoWeek: number
  isoYear: number
  isoLabel: string
  prevDate: string | null
  nextDate: string | null
}

export interface WeekDaySlot {
  date: string
  year: number
  monthIndex: number
  month: string
  monthSlug: string
  monthName: string
  monthShort: string
  day: number
  dayOfMonth: number
  dayName: string
  dayShort: string
  isoWeekday: number
  inYear2027: boolean
}

export interface WeekData {
  weekNumber: number // 1..53
  startDate: string // "2026-12-28"
  endDate: string // "2027-01-03"
  isoWeek: number
  isoYear: number
  isoLabel: string
  primaryMonthSlug: string
  primaryMonthName: string
  days: WeekDaySlot[]
}

export interface MonthWeekCell {
  date: string
  day: number
  inCurrentMonth: boolean
  inYear2027: boolean
}

export interface MonthWeekRow {
  weekNumber: number
  isoLabel: string
  cells: MonthWeekCell[]
}

export interface MonthData {
  slug: string
  name: string
  short: string
  index: number
  intention: string
  daysCount: number
  days: DayData[]
  weeks: MonthWeekRow[]
}

const DAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const

const DAY_NAMES_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const

const MONTH_META = [
  { slug: 'jan', name: 'January', short: 'JAN', index: 0, intention: 'begin softly' },
  { slug: 'feb', name: 'February', short: 'FEB', index: 1, intention: 'make room for love' },
  { slug: 'mar', name: 'March', short: 'MAR', index: 2, intention: 'welcome new growth' },
  { slug: 'apr', name: 'April', short: 'APR', index: 3, intention: 'keep things light' },
  { slug: 'may', name: 'May', short: 'MAY', index: 4, intention: 'bloom at your own pace' },
  { slug: 'jun', name: 'June', short: 'JUN', index: 5, intention: 'savor slow mornings' },
  { slug: 'jul', name: 'July', short: 'JUL', index: 6, intention: 'pause and reflect' },
  { slug: 'aug', name: 'August', short: 'AUG', index: 7, intention: 'protect your peace' },
  { slug: 'sep', name: 'September', short: 'SEP', index: 8, intention: 'return to gentle rhythms' },
  { slug: 'oct', name: 'October', short: 'OCT', index: 9, intention: 'let go softly' },
  { slug: 'nov', name: 'November', short: 'NOV', index: 10, intention: 'notice small blessings' },
  { slug: 'dec', name: 'December', short: 'DEC', index: 11, intention: 'close the year with warmth' },
] as const

export const MONTH_SUBTABS = [
  { slug: 'calendar', label: 'Calendar' },
  { slug: 'goals', label: 'Goals' },
  { slug: 'todo', label: 'To-do' },
  { slug: 'habits', label: 'Habits' },
  { slug: 'budget', label: 'Budget' },
] as const

export const BUDGET_CATEGORIES = [
  'Groceries',
  'Eating out',
  'Transport',
  'Home',
  'Utilities',
  'Health',
  'Beauty',
  'Clothing',
  'Fun',
  'Gifts',
  'Travel',
  'Education',
  'Pets',
  'Other',
] as const

function pad2(num: number): string {
  return String(num).padStart(2, '0')
}

export function formatDateISO(date: Date): string {
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`
}

export function parseDateISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d))
}

export function formatDisplayDate(iso: string, { includeYear = true } = {}): string {
  const date = parseDateISO(iso)
  const day = date.getUTCDate()
  const monthShort = MONTH_META[date.getUTCMonth()].name.slice(0, 3)
  return includeYear ? `${day} ${monthShort} ${date.getUTCFullYear()}` : `${day} ${monthShort}`
}

function addDaysUTC(date: Date, days: number): Date {
  const next = new Date(date.getTime())
  next.setUTCDate(next.getUTCDate() + days)
  return next
}

function getStartOfISOWeek(date: Date): Date {
  const day = date.getUTCDay() // 0 = Sun, 1 = Mon, ...
  const diff = day === 0 ? -6 : 1 - day
  return addDaysUTC(date, diff)
}

function getISOWeekday(date: Date): number {
  const day = date.getUTCDay()
  return day === 0 ? 7 : day
}

export function getISOWeekInfo(date: Date): { isoYear: number; isoWeek: number } {
  const target = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()))
  const dayNr = (target.getUTCDay() + 6) % 7 // Mon = 0, Sun = 6
  target.setUTCDate(target.getUTCDate() - dayNr + 3) // Thursday of current ISO week
  const isoYear = target.getUTCFullYear()
  const firstThursday = new Date(Date.UTC(isoYear, 0, 4))
  const firstDayNr = (firstThursday.getUTCDay() + 6) % 7
  firstThursday.setUTCDate(firstThursday.getUTCDate() - firstDayNr + 3)
  const isoWeek = 1 + Math.round((target.getTime() - firstThursday.getTime()) / (7 * 24 * 60 * 60 * 1000))
  return { isoYear, isoWeek }
}

// Generate all 53 Monday–Sunday weeks covering 2027-01-01 to 2027-12-31.
// W1 is the first week appearing on the January 2027 calendar (2026-12-28 to 2027-01-03).
function buildWeeks2027(): WeekData[] {
  const firstDay = new Date(Date.UTC(YEAR, 0, 1))
  const lastDay = new Date(Date.UTC(YEAR, 11, 31))
  let cursor = getStartOfISOWeek(firstDay)
  const weeks: WeekData[] = []
  let weekNumber = 1

  while (cursor <= lastDay) {
    const start = new Date(cursor.getTime())
    const end = addDaysUTC(start, 6)
    const { isoYear, isoWeek } = getISOWeekInfo(start)
    const days: WeekDaySlot[] = Array.from({ length: 7 }, (_, i) => {
      const d = addDaysUTC(start, i)
      const iso = formatDateISO(d)
      const meta = MONTH_META[d.getUTCMonth()]
      return {
        date: iso,
        year: d.getUTCFullYear(),
        monthIndex: d.getUTCMonth(),
        month: meta.name.toLowerCase(),
        monthSlug: meta.slug,
        monthName: meta.name,
        monthShort: meta.short,
        day: d.getUTCDate(),
        dayOfMonth: d.getUTCDate(),
        dayName: DAY_NAMES[d.getUTCDay()],
        dayShort: DAY_NAMES_SHORT[d.getUTCDay()],
        isoWeekday: getISOWeekday(d),
        inYear2027: d.getUTCFullYear() === YEAR,
      }
    })

    // Primary month inside 2027 (Thursday if in 2027, otherwise first in-2027 day)
    const primaryDay = days[3].inYear2027 ? days[3] : days.find((d) => d.inYear2027)!

    weeks.push({
      weekNumber,
      startDate: formatDateISO(start),
      endDate: formatDateISO(end),
      isoWeek,
      isoYear,
      isoLabel: isoYear === YEAR ? `W${isoWeek}` : `W${isoWeek} (${isoYear})`,
      primaryMonthSlug: primaryDay.monthSlug,
      primaryMonthName: MONTH_META[primaryDay.monthIndex].name,
      days,
    })

    cursor = addDaysUTC(cursor, 7)
    weekNumber += 1
  }

  return weeks
}

export const WEEKS_2027: WeekData[] = buildWeeks2027()

const WEEK_BY_DATE = new Map<string, WeekData>()
WEEKS_2027.forEach((week) => {
  week.days.forEach((d) => {
    WEEK_BY_DATE.set(d.date, week)
  })
})

const WEEKS_BY_NUMBER = new Map<number, WeekData>(WEEKS_2027.map((w) => [w.weekNumber, w]))

// Generate all 365 days of 2027 (1 Jan – 31 Dec)
function buildDays2027(): DayData[] {
  const days: DayData[] = []
  const start = new Date(Date.UTC(YEAR, 0, 1))
  const totalDays = 365

  for (let i = 0; i < totalDays; i += 1) {
    const d = addDaysUTC(start, i)
    const dateISO = formatDateISO(d)
    const monthMeta = MONTH_META[d.getUTCMonth()]
    const week = WEEK_BY_DATE.get(dateISO)!
    const dayOfMonth = d.getUTCDate()

    days.push({
      date: dateISO,
      dayOfYear: i + 1,
      weekNumber: week.weekNumber,
      month: monthMeta.name.toLowerCase(),
      monthIndex: monthMeta.index,
      dayOfMonth,
      dayName: DAY_NAMES[d.getUTCDay()],
      isoWeekday: getISOWeekday(d),
      day: dayOfMonth,
      monthSlug: monthMeta.slug,
      monthName: monthMeta.name,
      monthShort: monthMeta.short,
      dayShort: DAY_NAMES_SHORT[d.getUTCDay()],
      dayInitial: DAY_NAMES_SHORT[d.getUTCDay()][0],
      isoWeek: week.isoWeek,
      isoYear: week.isoYear,
      isoLabel: week.isoLabel,
      prevDate: i > 0 ? formatDateISO(addDaysUTC(start, i - 1)) : null,
      nextDate: i < totalDays - 1 ? formatDateISO(addDaysUTC(start, i + 1)) : null,
    })
  }

  return days
}

export const DAYS_2027: DayData[] = buildDays2027()
export const DAYS_BY_ISO = new Map<string, DayData>(DAYS_2027.map((d) => [d.date, d]))

// Generate 12 months with day lists & Monday–Sunday week rows
export const MONTHS_2027: MonthData[] = MONTH_META.map((meta) => {
  const days = DAYS_2027.filter((d) => d.monthIndex === meta.index)
  const firstDayOfMonth = parseDateISO(days[0].date)
  const lastDayOfMonth = parseDateISO(days[days.length - 1].date)

  const gridStart = getStartOfISOWeek(firstDayOfMonth)
  const gridEnd = addDaysUTC(getStartOfISOWeek(lastDayOfMonth), 6)

  const weeks: MonthWeekRow[] = []
  let cursor = new Date(gridStart.getTime())
  while (cursor <= gridEnd) {
    const startISO = formatDateISO(cursor)
    const weekObj = WEEK_BY_DATE.get(startISO)!
    const cells: MonthWeekCell[] = Array.from({ length: 7 }, (_, i) => {
      const cellDate = addDaysUTC(cursor, i)
      const iso = formatDateISO(cellDate)
      return {
        date: iso,
        day: cellDate.getUTCDate(),
        inCurrentMonth: cellDate.getUTCMonth() === meta.index && cellDate.getUTCFullYear() === YEAR,
        inYear2027: cellDate.getUTCFullYear() === YEAR,
      }
    })
    weeks.push({
      weekNumber: weekObj.weekNumber,
      isoLabel: weekObj.isoLabel,
      cells,
    })
    cursor = addDaysUTC(cursor, 7)
  }

  return {
    ...meta,
    daysCount: days.length,
    days,
    weeks,
  }
})

export const MONTHS_BY_SLUG = new Map<string, MonthData>(MONTHS_2027.map((m) => [m.slug, m]))

// Requested navigation & lookup helpers
export function getDayData(date: string | undefined | null): DayData | null {
  if (!date) return null
  return DAYS_BY_ISO.get(date) ?? null
}

export function getWeekData(weekNumber: number | string | undefined | null): WeekData | null {
  const parsed = Number(weekNumber)
  if (!Number.isInteger(parsed)) return null
  return WEEKS_BY_NUMBER.get(parsed) ?? null
}

export function getNextDay(date: string | undefined | null): DayData | null {
  const current = getDayData(date)
  if (!current?.nextDate) return null
  return DAYS_BY_ISO.get(current.nextDate) ?? null
}

export function getPrevDay(date: string | undefined | null): DayData | null {
  const current = getDayData(date)
  if (!current?.prevDate) return null
  return DAYS_BY_ISO.get(current.prevDate) ?? null
}

export function getNextWeek(weekNumber: number | string | undefined | null): WeekData | null {
  const current = getWeekData(weekNumber)
  if (!current) return null
  return WEEKS_BY_NUMBER.get(current.weekNumber + 1) ?? null
}

export function getPrevWeek(weekNumber: number | string | undefined | null): WeekData | null {
  const current = getWeekData(weekNumber)
  if (!current) return null
  return WEEKS_BY_NUMBER.get(current.weekNumber - 1) ?? null
}
