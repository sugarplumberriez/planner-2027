import {
  DAYS_2027,
  MONTHS_2027,
  YEAR,
  formatDateISO,
  parseDateISO,
} from '../../planner/data/calendar2027.ts'

function getTodayISO(now = new Date()) {
  const localUTC = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()))
  return formatDateISO(localUTC)
}

function countConsecutiveBackward(daysMap, startISO) {
  let streak = 0
  const cursor = parseDateISO(startISO)
  while (true) {
    const iso = formatDateISO(cursor)
    if (iso < `${YEAR}-01-01` || !daysMap[iso]) break
    streak += 1
    cursor.setUTCDate(cursor.getUTCDate() - 1)
  }
  return streak
}

/**
 * Consecutive completed days ending today (or yesterday if today isn't checked yet).
 * Before 2027 starts, previews the streak ending at the latest checked 2027 date.
 */
export function computeCurrentStreak(daysMap = {}, now = new Date()) {
  const todayISO = getTodayISO(now)
  const loggedDates = DAYS_2027.filter((d) => Boolean(daysMap[d.date])).map((d) => d.date)

  if (loggedDates.length === 0) {
    return { streak: 0, isPreview: todayISO < `${YEAR}-01-01` }
  }

  if (todayISO < `${YEAR}-01-01`) {
    const latest = loggedDates[loggedDates.length - 1]
    return { streak: countConsecutiveBackward(daysMap, latest), isPreview: true }
  }

  if (todayISO > `${YEAR}-12-31`) {
    return { streak: countConsecutiveBackward(daysMap, `${YEAR}-12-31`), isPreview: false }
  }

  if (daysMap[todayISO]) {
    return { streak: countConsecutiveBackward(daysMap, todayISO), isPreview: false }
  }

  const yesterday = parseDateISO(todayISO)
  yesterday.setUTCDate(yesterday.getUTCDate() - 1)
  const yesterdayISO = formatDateISO(yesterday)
  return {
    streak: yesterdayISO >= `${YEAR}-01-01` ? countConsecutiveBackward(daysMap, yesterdayISO) : 0,
    isPreview: false,
  }
}

/**
 * Longest consecutive run of checked days across all 365 days of 2027.
 */
export function computeLongestStreak(daysMap = {}) {
  let longest = 0
  let current = 0

  for (const d of DAYS_2027) {
    if (daysMap[d.date]) {
      current += 1
      if (current > longest) longest = current
    } else {
      current = 0
    }
  }

  return longest
}

/**
 * Percentage of checked days over days elapsed so far in 2027.
 * Before 2027 starts, evaluates against all 365 days so rate stays accurate and honest.
 */
export function computeCompletionRate(daysMap = {}, now = new Date()) {
  const todayISO = getTodayISO(now)
  const checkedCount = DAYS_2027.filter((d) => Boolean(daysMap[d.date])).length

  let denominator = DAYS_2027.length
  let isBefore2027 = false

  if (todayISO < `${YEAR}-01-01`) {
    isBefore2027 = true
    denominator = DAYS_2027.length
  } else if (todayISO <= `${YEAR}-12-31`) {
    const match = DAYS_2027.find((d) => d.date === todayISO)
    denominator = match ? match.dayOfYear : DAYS_2027.length
  }

  const rate = denominator > 0 ? Math.round((checkedCount / denominator) * 100) : 0
  return {
    rate,
    checkedCount,
    denominator,
    isBefore2027,
  }
}

/**
 * Build monthly completion rates (12 entries) + best & needs-work month badges.
 */
export function computeMonthlyStats(daysMap = {}) {
  const monthly = MONTHS_2027.map((month) => {
    const done = month.days.filter((d) => Boolean(daysMap[d.date])).length
    const rate = Math.round((done / month.daysCount) * 100)
    return {
      slug: month.slug,
      name: month.name,
      short: month.name.slice(0, 3),
      done,
      total: month.daysCount,
      rate,
    }
  })

  const activeMonths = monthly.filter((m) => m.done > 0)
  if (activeMonths.length === 0) {
    return { monthly, bestMonth: null, needsWorkMonth: null }
  }

  const bestMonth = activeMonths.reduce((best, curr) => (curr.rate > best.rate ? curr : best), activeMonths[0])

  // Compare lowest among months that have started/logged; if only 1 month logged, compare across all logged
  const pool = activeMonths.length >= 2 ? activeMonths : monthly
  const needsWorkMonth = pool.reduce(
    (low, curr) => (curr.rate < low.rate ? curr : low),
    pool[0],
  )

  return {
    monthly,
    bestMonth,
    needsWorkMonth: needsWorkMonth.slug === bestMonth.slug ? null : needsWorkMonth,
  }
}

/**
 * Build GitHub-style contribution heatmap columns grouped by month (Mon=row 0 .. Sun=row 6).
 */
export function buildMonthHeatmapGroups(daysMap = {}) {
  return MONTHS_2027.map((month) => {
    const firstDay = month.days[0]
    const leadingEmpty = firstDay.isoWeekday - 1 // 0 for Mon, 6 for Sun
    const cells = [
      ...Array.from({ length: leadingEmpty }, () => null),
      ...month.days.map((d) => ({
        date: d.date,
        day: d.dayOfMonth,
        dayName: d.dayName,
        monthName: month.name,
        checked: Boolean(daysMap[d.date]),
      })),
    ]

    const columns = []
    for (let i = 0; i < cells.length; i += 7) {
      const col = cells.slice(i, i + 7)
      while (col.length < 7) col.push(null)
      columns.push(col)
    }

    const doneCount = month.days.filter((d) => Boolean(daysMap[d.date])).length
    return {
      slug: month.slug,
      name: month.name,
      short: month.name.slice(0, 3),
      doneCount,
      daysCount: month.daysCount,
      columns,
    }
  })
}

export function buildHabitAnalytics(habit, daysMap = {}, now = new Date()) {
  const current = computeCurrentStreak(daysMap, now)
  const longestStreak = computeLongestStreak(daysMap)
  const completion = computeCompletionRate(daysMap, now)
  const { monthly, bestMonth, needsWorkMonth } = computeMonthlyStats(daysMap)
  const heatmapGroups = buildMonthHeatmapGroups(daysMap)

  return {
    id: habit.id,
    name: habit.name,
    currentStreak: current.streak,
    isPreviewStreak: current.isPreview,
    longestStreak,
    completionRate: completion.rate,
    checkedCount: completion.checkedCount,
    denominator: completion.denominator,
    isBefore2027: completion.isBefore2027,
    monthly,
    bestMonth,
    needsWorkMonth,
    heatmapGroups,
  }
}

export const CHART_PALETTE = [
  '#627a5d', // sage-deep
  '#5c7c93', // mist-deep
  '#9e6b64', // blush-deep
  '#b89448', // ochre
  '#7d6c92', // lavender-deep
  '#6f655b', // ink-soft
]
