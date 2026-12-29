import {
  BUDGET_CATEGORIES,
  DAYS_2027,
  DAYS_BY_ISO,
  MONTHS_2027,
  WEEKS_2027,
  YEAR,
  formatDateISO,
  parseDateISO,
} from '../data/calendar2027.ts'
import { readStorage } from './storage'

const MS_PER_DAY = 24 * 60 * 60 * 1000

const FULL_DAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
]

const FULL_MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

export function toNumber(val) {
  if (val === '' || val === null || val === undefined) return 0
  const parsed = Number(val)
  return Number.isFinite(parsed) ? parsed : 0
}

export function formatCurrency(num) {
  const safe = Number.isFinite(num) ? num : 0
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe)
}

export function getDateContext(now = new Date()) {
  const localUTC = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()))
  const todayISO = formatDateISO(localUTC)
  const dayName = FULL_DAY_NAMES[localUTC.getUTCDay()]
  const monthName = FULL_MONTH_NAMES[localUTC.getUTCMonth()]
  const formattedDate = `${dayName}, ${localUTC.getUTCDate()} ${monthName} ${localUTC.getUTCFullYear()}`

  const jan1 = new Date(Date.UTC(YEAR, 0, 1))
  const dec31 = new Date(Date.UTC(YEAR, 11, 31))

  let status = 'in-2027'
  let daysUntil2027 = 0
  let dayOfYear = null
  let countdownText = ''
  let todayRoute = '/planner/day/2027-01-01'
  let todayLinkLabel = 'Open Jan 1, 2027'

  if (localUTC < jan1) {
    status = 'before-2027'
    daysUntil2027 = Math.round((jan1.getTime() - localUTC.getTime()) / MS_PER_DAY)
    countdownText =
      daysUntil2027 === 1 ? '1 day until 2027' : `${daysUntil2027} days until 2027`
    todayRoute = '/planner/day/2027-01-01'
    todayLinkLabel = 'Open Jan 1, 2027'
  } else if (localUTC > dec31) {
    status = 'after-2027'
    countdownText = '2027 complete · Year in review'
    todayRoute = '/planner/day/2027-12-31'
    todayLinkLabel = 'Open Dec 31, 2027'
  } else {
    status = 'in-2027'
    dayOfYear = DAYS_BY_ISO.get(todayISO)?.dayOfYear ?? 1
    countdownText = `Day ${dayOfYear} of 365`
    todayRoute = `/planner/day/${todayISO}`
    todayLinkLabel = 'Open today'
  }

  // Pick active week (if today is in Week 1's late-Dec 2026 range, it matches Week 1 directly)
  const matchingWeek = WEEKS_2027.find((w) => w.days.some((d) => d.date === todayISO))
  const activeWeek =
    matchingWeek ?? (status === 'after-2027' ? WEEKS_2027[WEEKS_2027.length - 1] : WEEKS_2027[0])

  // Pick active month (Jan before 2027, current month in 2027, Dec after 2027)
  const activeMonth =
    status === 'in-2027'
      ? MONTHS_2027[localUTC.getUTCMonth()]
      : status === 'after-2027'
        ? MONTHS_2027[11]
        : MONTHS_2027[0]

  return {
    todayISO,
    formattedDate,
    status,
    daysUntil2027,
    dayOfYear,
    countdownText,
    todayRoute,
    todayLinkLabel,
    activeWeek,
    activeMonth,
  }
}

export function getWeeklyTodoSummary(week) {
  if (!week) {
    return {
      weekNumber: 1,
      done: 0,
      total: 0,
      pct: 0,
      hasAnyData: false,
      route: '/planner/week/1',
    }
  }

  let done = 0
  let total = 0
  let hasAnyData = false

  for (const daySlot of week.days) {
    if (!daySlot.inYear2027) continue
    const raw = readStorage(`day-${daySlot.date}`, null)
    if (!raw || typeof raw !== 'object') continue
    const todos = Array.isArray(raw.todos) ? raw.todos : []
    if (todos.length > 0) {
      hasAnyData = true
      total += todos.length
      done += todos.filter((item) => item && item.done).length
    }
  }

  return {
    weekNumber: week.weekNumber,
    startDate: week.startDate,
    endDate: week.endDate,
    done,
    total,
    pct: total > 0 ? Math.round((done / total) * 100) : 0,
    hasAnyData,
    route: `/planner/week/${week.weekNumber}`,
  }
}

export function getMonthGoalsSummary(month) {
  const safeMonth = month ?? MONTHS_2027[0]
  const raw = readStorage(`${safeMonth.slug}-goals`, null)
  const goals = Array.isArray(raw) ? raw : []

  const withActionSteps = goals.filter(
    (g) => typeof g?.actionSteps === 'string' && g.actionSteps.trim().length > 0,
  ).length
  const achieved = goals.filter((g) => Boolean(g?.done)).length
  const withTitles = goals.filter(
    (g) => typeof g?.title === 'string' && g.title.trim().length > 0,
  ).length

  return {
    monthName: safeMonth.name,
    monthSlug: safeMonth.slug,
    withActionSteps,
    achieved,
    withTitles,
    total: 3,
    pct: Math.round((withActionSteps / 3) * 100),
    hasAnyData: withActionSteps > 0 || withTitles > 0 || achieved > 0,
    route: `/planner/month/${safeMonth.slug}/goals`,
  }
}

function countConsecutiveBackward(daysMap, startISO) {
  let streak = 0
  let cursor = parseDateISO(startISO)
  while (true) {
    const iso = formatDateISO(cursor)
    if (iso < `${YEAR}-01-01` || !daysMap[iso]) break
    streak += 1
    cursor.setUTCDate(cursor.getUTCDate() - 1)
  }
  return streak
}

export function getAnnualHabitStreak(todayISO, status) {
  const raw = readStorage('habit-annual', null)
  const habitName = typeof raw?.name === 'string' ? raw.name.trim() : ''
  const daysMap = raw?.days && typeof raw.days === 'object' ? raw.days : {}

  const loggedDates = DAYS_2027.filter((d) => Boolean(daysMap[d.date])).map((d) => d.date)
  const totalLogged = loggedDates.length

  if (totalLogged === 0 && !habitName) {
    return {
      habitName: '',
      streak: 0,
      totalLogged: 0,
      totalDays: DAYS_2027.length,
      hasAnyData: false,
      isPreview: status === 'before-2027',
      route: '/planner/habit',
    }
  }

  let streak = 0
  let isPreview = false

  if (status === 'in-2027') {
    if (daysMap[todayISO]) {
      streak = countConsecutiveBackward(daysMap, todayISO)
    } else {
      const yesterday = parseDateISO(todayISO)
      yesterday.setUTCDate(yesterday.getUTCDate() - 1)
      const yesterdayISO = formatDateISO(yesterday)
      streak = yesterdayISO >= `${YEAR}-01-01` ? countConsecutiveBackward(daysMap, yesterdayISO) : 0
    }
  } else if (status === 'before-2027') {
    isPreview = true
    if (loggedDates.length > 0) {
      const latestCheckedISO = loggedDates[loggedDates.length - 1]
      streak = countConsecutiveBackward(daysMap, latestCheckedISO)
    }
  } else {
    streak = countConsecutiveBackward(daysMap, `${YEAR}-12-31`)
  }

  return {
    habitName,
    streak,
    totalLogged,
    totalDays: DAYS_2027.length,
    hasAnyData: true,
    isPreview,
    route: '/planner/habit',
  }
}

export function getMonthBudgetSummary(month) {
  const safeMonth = month ?? MONTHS_2027[0]
  const raw = readStorage(`${safeMonth.slug}-budget`, null)

  if (!raw || typeof raw !== 'object') {
    return {
      monthName: safeMonth.name,
      monthSlug: safeMonth.slug,
      incomeActual: 0,
      billsTotal: 0,
      spendingTotal: 0,
      savingsTotal: 0,
      leftOver: 0,
      hasAnyData: false,
      route: `/planner/month/${safeMonth.slug}/budget`,
    }
  }

  const income = Array.isArray(raw.income) ? raw.income : []
  const bills = Array.isArray(raw.bills) ? raw.bills : []
  const savings = Array.isArray(raw.savings) ? raw.savings : []
  const dailyLog = Array.isArray(raw.dailyLog) ? raw.dailyLog : []
  const categories = raw.categories && typeof raw.categories === 'object' ? raw.categories : {}

  const incomeActual = income.reduce((sum, row) => sum + toNumber(row?.actual), 0)
  const billsTotal = bills.reduce((sum, row) => sum + toNumber(row?.amount), 0)
  const savingsTotal = savings.reduce((sum, row) => sum + toNumber(row?.saved), 0)
  const spendingTotal = BUDGET_CATEGORIES.reduce(
    (sum, cat) => sum + toNumber(categories[cat]?.spent),
    0,
  )

  const hasCategoryValues = BUDGET_CATEGORIES.some((cat) => {
    const entry = categories[cat]
    return entry && (String(entry.budget ?? '').trim() !== '' || String(entry.spent ?? '').trim() !== '')
  })

  const hasAnyData =
    income.length > 0 ||
    bills.length > 0 ||
    savings.length > 0 ||
    dailyLog.length > 0 ||
    hasCategoryValues

  const leftOver = incomeActual - billsTotal - spendingTotal - savingsTotal

  return {
    monthName: safeMonth.name,
    monthSlug: safeMonth.slug,
    incomeActual,
    billsTotal,
    spendingTotal,
    savingsTotal,
    leftOver,
    hasAnyData,
    route: `/planner/month/${safeMonth.slug}/budget`,
  }
}

export function getWordOfYearSummary() {
  const raw = readStorage('annual-goals', null)
  const word = typeof raw?.wordOfTheYear === 'string' ? raw.wordOfTheYear.trim() : ''
  return {
    word,
    hasWord: word.length > 0,
    route: '/planner/goals',
  }
}

export function getBucketListSummary() {
  const raw = readStorage('bucket-list', null)
  const list = Array.isArray(raw) ? raw : []
  const total = 36
  const completed = list.filter((item) => Boolean(item?.done)).length
  const filled = list.filter(
    (item) => typeof item?.text === 'string' && item.text.trim().length > 0,
  ).length

  return {
    completed,
    filled,
    total,
    pct: Math.round((completed / total) * 100),
    hasAnyData: completed > 0 || filled > 0,
    route: '/planner/bucket-list',
  }
}

export function getPlannerOverviewSummary(now = new Date()) {
  const dateContext = getDateContext(now)
  return {
    dateContext,
    weeklyTodo: getWeeklyTodoSummary(dateContext.activeWeek),
    monthGoals: getMonthGoalsSummary(dateContext.activeMonth),
    habitStreak: getAnnualHabitStreak(dateContext.todayISO, dateContext.status),
    monthBudget: getMonthBudgetSummary(dateContext.activeMonth),
    wordOfYear: getWordOfYearSummary(),
    bucketList: getBucketListSummary(),
  }
}
