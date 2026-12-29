import { BUDGET_CATEGORIES, MONTHS_2027 } from '../../planner/data/calendar2027.ts'
import { readStorage } from '../../planner/utils/storage'
import { getCategoryColor } from '../constants'

export interface CategoryBreakdownItem {
  category: string
  color: string
  budget: number
  spent: number
  pct: number
  overBudget: boolean
}

export interface MonthlyExpensePoint {
  month: string // "Jan".."Dec"
  slug: string // "jan".."dec"
  name: string // "January".."December"
  income: number
  bills: number
  spending: number
  savings: number
  leftOver: number
  hasData: boolean
  categories: Record<string, { budget: number; spent: number }>
}

export interface YearExpenseAggregate {
  hasAnyData: boolean
  monthsWithDataCount: number
  totals: {
    income: number
    bills: number
    spending: number
    savings: number
    leftOver: number
  }
  categories: CategoryBreakdownItem[]
  monthly: MonthlyExpensePoint[]
  largestCategory: CategoryBreakdownItem | null
  smallestCategory: CategoryBreakdownItem | null
  highestSavingsMonth: MonthlyExpensePoint | null
  watchMonth: MonthlyExpensePoint | null
}

function toNum(val: unknown): number {
  if (val === '' || val === null || val === undefined) return 0
  const n = Number(val)
  return Number.isFinite(n) ? n : 0
}

export function formatMoney(amount: number, decimals = 2): string {
  const safe = Number.isFinite(amount) ? amount : 0
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe)
}

export function formatCompactMoney(amount: number): string {
  const abs = Math.abs(amount)
  if (abs >= 1_000_000) return `${(amount / 1_000_000).toFixed(1)}M`
  if (abs >= 1_000) return `${(amount / 1_000).toFixed(abs % 1000 === 0 ? 0 : 1)}k`
  return String(Math.round(amount))
}

function parseMonthBudget(slug: string, name: string, shortLabel: string): MonthlyExpensePoint {
  const raw = readStorage(`${slug}-budget`, null)

  const emptyCategories: Record<string, { budget: number; spent: number }> = {}
  for (const cat of BUDGET_CATEGORIES) {
    emptyCategories[cat] = { budget: 0, spent: 0 }
  }

  if (!raw || typeof raw !== 'object') {
    return {
      month: shortLabel,
      slug,
      name,
      income: 0,
      bills: 0,
      spending: 0,
      savings: 0,
      leftOver: 0,
      hasData: false,
      categories: emptyCategories,
    }
  }

  const incomeRows = Array.isArray((raw as any).income) ? (raw as any).income : []
  const billRows = Array.isArray((raw as any).bills) ? (raw as any).bills : []
  const savingRows = Array.isArray((raw as any).savings) ? (raw as any).savings : []
  const dailyRows = Array.isArray((raw as any).dailyLog) ? (raw as any).dailyLog : []
  const rawCats =
    (raw as any).categories && typeof (raw as any).categories === 'object'
      ? (raw as any).categories
      : {}

  const income = incomeRows.reduce((s: number, r: any) => s + toNum(r?.actual), 0)
  const bills = billRows.reduce((s: number, r: any) => s + toNum(r?.amount), 0)
  const savings = savingRows.reduce((s: number, r: any) => s + toNum(r?.saved), 0)

  let spending = 0
  let hasCatEntry = false
  const categories: Record<string, { budget: number; spent: number }> = {}

  for (const cat of BUDGET_CATEGORIES) {
    const entry = rawCats[cat]
    const b = toNum(entry?.budget)
    const sp = toNum(entry?.spent)
    if (
      entry &&
      (String(entry.budget ?? '').trim() !== '' || String(entry.spent ?? '').trim() !== '')
    ) {
      hasCatEntry = true
    }
    spending += sp
    categories[cat] = { budget: b, spent: sp }
  }

  const hasData =
    incomeRows.length > 0 ||
    billRows.length > 0 ||
    savingRows.length > 0 ||
    dailyRows.length > 0 ||
    hasCatEntry

  const leftOver = income - bills - spending - savings

  return {
    month: shortLabel,
    slug,
    name,
    income,
    bills,
    spending,
    savings,
    leftOver,
    hasData,
    categories,
  }
}

export function buildCategoryBreakdown(
  monthPoints: MonthlyExpensePoint[],
): CategoryBreakdownItem[] {
  const sums: Record<string, { budget: number; spent: number }> = {}
  for (const cat of BUDGET_CATEGORIES) {
    sums[cat] = { budget: 0, spent: 0 }
  }

  for (const point of monthPoints) {
    for (const cat of BUDGET_CATEGORIES) {
      sums[cat].budget += point.categories[cat]?.budget ?? 0
      sums[cat].spent += point.categories[cat]?.spent ?? 0
    }
  }

  const totalSpent = Object.values(sums).reduce((acc, s) => acc + s.spent, 0)

  return BUDGET_CATEGORIES.map((category) => {
    const budget = sums[category].budget
    const spent = sums[category].spent
    const pct = totalSpent > 0 ? Math.round((spent / totalSpent) * 1000) / 10 : 0
    return {
      category,
      color: getCategoryColor(category),
      budget,
      spent,
      pct,
      overBudget: spent > budget && budget > 0,
    }
  })
}

export function aggregateYear(): YearExpenseAggregate {
  const monthly = MONTHS_2027.map((m) =>
    parseMonthBudget(m.slug, m.name, m.name.slice(0, 3)),
  )

  const activeMonths = monthly.filter((m) => m.hasData)
  const totals = activeMonths.reduce(
    (acc, m) => ({
      income: acc.income + m.income,
      bills: acc.bills + m.bills,
      spending: acc.spending + m.spending,
      savings: acc.savings + m.savings,
      leftOver: acc.leftOver + m.leftOver,
    }),
    { income: 0, bills: 0, spending: 0, savings: 0, leftOver: 0 },
  )

  const categories = buildCategoryBreakdown(monthly)
  const nonZeroCats = categories.filter((c) => c.spent > 0)
  const largestCategory =
    nonZeroCats.length > 0
      ? nonZeroCats.reduce((max, c) => (c.spent > max.spent ? c : max), nonZeroCats[0])
      : null
  const smallestCategory =
    nonZeroCats.length > 0
      ? nonZeroCats.reduce((min, c) => (c.spent < min.spent ? c : min), nonZeroCats[0])
      : null

  const monthsWithSavings = activeMonths.filter((m) => m.savings > 0)
  const highestSavingsMonth =
    monthsWithSavings.length > 0
      ? monthsWithSavings.reduce(
          (max, m) => (m.savings > max.savings ? m : max),
          monthsWithSavings[0],
        )
      : null

  const watchMonth =
    activeMonths.length > 0
      ? activeMonths.reduce(
          (min, m) => (m.leftOver < min.leftOver ? m : min),
          activeMonths[0],
        )
      : null

  return {
    hasAnyData: activeMonths.length > 0,
    monthsWithDataCount: activeMonths.length,
    totals,
    categories,
    monthly,
    largestCategory,
    smallestCategory,
    highestSavingsMonth,
    watchMonth,
  }
}

export function getFilteredSummary(yearData: YearExpenseAggregate, filterSlug: string) {
  if (filterSlug === 'year') {
    return {
      scopeLabel: 'Full year 2027',
      isFullYear: true,
      hasData: yearData.hasAnyData,
      totals: yearData.totals,
      categories: yearData.categories,
      largestCategory: yearData.largestCategory,
      smallestCategory: yearData.smallestCategory,
    }
  }

  const point = yearData.monthly.find((m) => m.slug === filterSlug)
  if (!point) {
    return {
      scopeLabel: 'Full year 2027',
      isFullYear: true,
      hasData: yearData.hasAnyData,
      totals: yearData.totals,
      categories: yearData.categories,
      largestCategory: yearData.largestCategory,
      smallestCategory: yearData.smallestCategory,
    }
  }

  const categories = buildCategoryBreakdown([point])
  const nonZero = categories.filter((c) => c.spent > 0)
  const largestCategory =
    nonZero.length > 0
      ? nonZero.reduce((max, c) => (c.spent > max.spent ? c : max), nonZero[0])
      : null
  const smallestCategory =
    nonZero.length > 0
      ? nonZero.reduce((min, c) => (c.spent < min.spent ? c : min), nonZero[0])
      : null

  return {
    scopeLabel: `${point.name} 2027`,
    isFullYear: false,
    hasData: point.hasData,
    totals: {
      income: point.income,
      bills: point.bills,
      spending: point.spending,
      savings: point.savings,
      leftOver: point.leftOver,
    },
    categories,
    largestCategory,
    smallestCategory,
  }
}
