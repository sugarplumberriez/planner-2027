import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { MONTHS_2027 } from '../planner/data/calendar2027.ts'
import {
  aggregateYear,
  formatMoney,
  getFilteredSummary,
} from './utils/aggregateYear.ts'
import SpendingDonutChart from './components/SpendingDonutChart'
import MonthlyTrendChart from './components/MonthlyTrendChart'
import SpendingVsBudgetChart from './components/SpendingVsBudgetChart'

export default function ExpensesPage() {
  const { key: locationKey } = useLocation()
  const [yearData, setYearData] = useState(() => aggregateYear())
  const [filterSlug, setFilterSlug] = useState('year') // 'year' or 'jan'..'dec'

  // Always refresh directly from localStorage when revisited or updated in another tab
  useEffect(() => {
    const refresh = () => setYearData(aggregateYear())
    refresh()
    window.addEventListener('storage', refresh)
    window.addEventListener('focus', refresh)
    return () => {
      window.removeEventListener('storage', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [locationKey])

  const view = getFilteredSummary(yearData, filterSlug)
  const isLeftOverNegative = view.totals.leftOver < 0

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-8 sm:py-12">
      <section className="space-y-8">
        {/* Header + Filter dropdown */}
        <header className="flex flex-col gap-4 border-b border-oat/70 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-muted">
              Module · Annual financial analytics
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-serif text-4xl font-normal tracking-tight text-ink sm:text-5xl">
                Expense Tracker 2027
              </h1>
              <span className="rounded-full bg-blush/75 px-3 py-1 text-xs font-medium text-ink-soft">
                {yearData.monthsWithDataCount} / 12 months logged
              </span>
            </div>
            <p className="max-w-2xl text-sm leading-relaxed text-ink-soft">
              Live spending, savings, and cashflow insights pulled directly from your monthly
              Planner 2027 Budget tabs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex items-center gap-2 rounded-full border border-oat bg-paper px-4 py-2 text-xs text-ink-soft shadow-xs">
              <span className="font-medium text-ink-muted">Period:</span>
              <select
                value={filterSlug}
                onChange={(e) => setFilterSlug(e.target.value)}
                aria-label="Filter expense period"
                className="bg-transparent font-medium text-ink outline-none"
              >
                <option value="year">Full year</option>
                {MONTHS_2027.map((m) => (
                  <option key={m.slug} value={m.slug}>
                    {m.name} 2027
                  </option>
                ))}
              </select>
            </label>

            <Link
              to={
                filterSlug === 'year'
                  ? '/planner/month/jan/budget'
                  : `/planner/month/${filterSlug}/budget`
              }
              className="rounded-full bg-sage px-4 py-2 text-xs font-medium text-ink transition hover:bg-sage/80"
            >
              Edit in Planner →
            </Link>
          </div>
        </header>

        {/* Empty State */}
        {!yearData.hasAnyData ? (
          <div className="rounded-3xl border border-dashed border-oat bg-paper px-6 py-16 text-center shadow-[0_2px_16px_rgba(62,55,49,0.02)]">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-muted">
              No records found
            </p>
            <h2 className="mt-2 font-serif text-3xl font-normal text-ink">
              No expense data yet
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
              Fill in the Budget tab on any monthly Planner page first, and your charts and
              yearly insights will appear here automatically.
            </p>
            <Link
              to="/planner/month/jan/budget"
              className="mt-6 inline-flex rounded-full bg-sage px-6 py-2.5 text-xs font-medium text-ink transition hover:bg-sage/80"
            >
              Open January Budget →
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {/* 4 Summary Cards */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="rounded-3xl border border-oat/80 bg-paper p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)]">
                <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-ink-muted">
                  Total income
                </p>
                <p
                  data-testid="exp-total-income"
                  className="mt-2 font-serif text-3xl tabular-nums text-ink sm:text-4xl"
                >
                  {formatMoney(view.totals.income)}
                </p>
                <p className="mt-1 text-[11px] text-ink-soft">{view.scopeLabel}</p>
              </div>

              <div className="rounded-3xl border border-oat/80 bg-paper p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)]">
                <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-ink-muted">
                  Total spending
                </p>
                <p
                  data-testid="exp-total-spending"
                  className="mt-2 font-serif text-3xl tabular-nums text-ink sm:text-4xl"
                >
                  {formatMoney(view.totals.spending)}
                </p>
                <p className="mt-1 text-[11px] tabular-nums text-ink-soft">
                  Bills: {formatMoney(view.totals.bills)}
                </p>
              </div>

              <div className="rounded-3xl border border-oat/80 bg-paper p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)]">
                <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-ink-muted">
                  Total savings
                </p>
                <p
                  data-testid="exp-total-savings"
                  className="mt-2 font-serif text-3xl tabular-nums text-[#5c7c93] sm:text-4xl"
                >
                  {formatMoney(view.totals.savings)}
                </p>
                <p className="mt-1 text-[11px] text-ink-soft">{view.scopeLabel}</p>
              </div>

              <div
                className={`rounded-3xl border p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)] ${
                  isLeftOverNegative
                    ? 'border-[#ecc2be] bg-[#fdeceb]/60'
                    : 'border-sage-deep/30 bg-sage/35'
                }`}
              >
                <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-ink-soft">
                  Left over
                </p>
                <p
                  data-testid="exp-total-leftover"
                  className={`mt-2 font-serif text-3xl tabular-nums sm:text-4xl ${
                    isLeftOverNegative ? 'text-[#b4322b]' : 'text-sage-deep'
                  }`}
                >
                  {formatMoney(view.totals.leftOver)}
                </p>
                <p className="mt-1 text-[11px] text-ink-soft">
                  {isLeftOverNegative ? 'Over income' : 'Income − Bills − Spending − Savings'}
                </p>
              </div>
            </div>

            {/* Section D — Auto-generated insight cards */}
            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-3xl border border-oat/80 bg-butter/30 p-5 shadow-[0_2px_12px_rgba(62,55,49,0.03)]">
                <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-ink-muted">
                  Top spending category
                </p>
                <p className="mt-2 font-serif text-xl text-ink">
                  {view.largestCategory
                    ? `${view.largestCategory.category} (${formatMoney(view.largestCategory.spent)})`
                    : 'No spending recorded yet'}
                </p>
                <p className="mt-1 text-[11px] text-ink-soft">
                  Largest category for {view.scopeLabel.toLowerCase()}
                  {view.smallestCategory && view.smallestCategory.category !== view.largestCategory?.category
                    ? ` · Smallest: ${view.smallestCategory.category} (${formatMoney(view.smallestCategory.spent)})`
                    : ''}
                </p>
              </div>

              <div className="rounded-3xl border border-oat/80 bg-mist/35 p-5 shadow-[0_2px_12px_rgba(62,55,49,0.03)]">
                <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-ink-muted">
                  Highest savings month
                </p>
                <p className="mt-2 font-serif text-xl text-ink">
                  {yearData.highestSavingsMonth
                    ? `${yearData.highestSavingsMonth.name} (${formatMoney(yearData.highestSavingsMonth.savings)})`
                    : 'No savings logged yet'}
                </p>
                <p className="mt-1 text-[11px] text-ink-soft">
                  Strongest saving month across logged 2027 data
                </p>
              </div>

              <div
                className={`rounded-3xl border p-5 shadow-[0_2px_12px_rgba(62,55,49,0.03)] ${
                  yearData.watchMonth && yearData.watchMonth.leftOver < 0
                    ? 'border-[#ecc2be] bg-[#fdeceb]/55'
                    : 'border-oat/80 bg-blush/25'
                }`}
              >
                <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-ink-muted">
                  Month to watch
                </p>
                <p
                  className={`mt-2 font-serif text-xl ${
                    yearData.watchMonth && yearData.watchMonth.leftOver < 0
                      ? 'text-[#b4322b]'
                      : 'text-ink'
                  }`}
                >
                  {yearData.watchMonth
                    ? `${yearData.watchMonth.name} (${formatMoney(yearData.watchMonth.leftOver)})`
                    : 'Not enough data yet'}
                </p>
                <p className="mt-1 text-[11px] text-ink-soft">
                  {yearData.watchMonth && yearData.watchMonth.leftOver < 0
                    ? 'Negative left-over balance'
                    : 'Lowest remaining balance among logged months'}
                </p>
              </div>
            </div>

            {/* Section A — Donut Chart */}
            <SpendingDonutChart
              categories={view.categories}
              totalSpending={view.totals.spending}
              scopeLabel={view.scopeLabel}
            />

            {/* Section B — Monthly Trend Line/Area Chart */}
            <MonthlyTrendChart monthlyData={yearData.monthly} />

            {/* Section C — Horizontal Budget vs Spent Bar Chart */}
            <SpendingVsBudgetChart
              categories={view.categories}
              scopeLabel={view.scopeLabel}
            />
          </div>
        )}
      </section>
    </main>
  )
}
