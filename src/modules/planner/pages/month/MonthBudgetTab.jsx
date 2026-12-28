import { useMemo } from 'react'
import { useOutletContext } from 'react-router-dom'
import { SaveBadge } from '../../components/PageShell'
import { BUDGET_CATEGORIES } from '../../data/calendar2027'
import { createId, usePlannerStorage } from '../../hooks/usePlannerStorage'

function createDefaultCategories() {
  return BUDGET_CATEGORIES.reduce((acc, category) => {
    acc[category] = { budget: '', spent: '' }
    return acc
  }, {})
}

function createDefaultBudget() {
  return {
    income: [],
    bills: [],
    savings: [],
    categories: createDefaultCategories(),
    dailyLog: [],
  }
}

function toNumber(val) {
  if (val === '' || val === null || val === undefined) return 0
  const parsed = Number(val)
  return Number.isFinite(parsed) ? parsed : 0
}

function formatMoney(num) {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num)
}

function NumberCellInput({ value, onChange, ariaLabel, placeholder = '0.00' }) {
  return (
    <input
      type="number"
      step="0.01"
      min="0"
      inputMode="decimal"
      value={value}
      onChange={onChange}
      aria-label={ariaLabel}
      placeholder={placeholder}
      className="w-full rounded-xl border border-oat/75 bg-paper px-2.5 py-1.5 text-right text-xs tabular-nums text-ink outline-none transition placeholder:text-ink-muted/60 focus:border-taupe"
    />
  )
}

export default function MonthBudgetTab() {
  const { month } = useOutletContext()
  const [rawBudget, setBudget, { saveState }] = usePlannerStorage(
    `${month.slug}-budget`,
    createDefaultBudget,
  )

  const budget = useMemo(
    () => ({
      income: Array.isArray(rawBudget?.income) ? rawBudget.income : [],
      bills: Array.isArray(rawBudget?.bills) ? rawBudget.bills : [],
      savings: Array.isArray(rawBudget?.savings) ? rawBudget.savings : [],
      categories: {
        ...createDefaultCategories(),
        ...(rawBudget?.categories ?? {}),
      },
      dailyLog: Array.isArray(rawBudget?.dailyLog) ? rawBudget.dailyLog : [],
    }),
    [rawBudget],
  )

  // Automatic computed totals (never manual input)
  const totals = useMemo(() => {
    const incomeExpected = budget.income.reduce((sum, row) => sum + toNumber(row.expected), 0)
    const incomeActual = budget.income.reduce((sum, row) => sum + toNumber(row.actual), 0)

    const billsTotal = budget.bills.reduce((sum, row) => sum + toNumber(row.amount), 0)
    const billsPaidCount = budget.bills.filter((row) => row.paid).length
    const billsPaidAmount = budget.bills
      .filter((row) => row.paid)
      .reduce((sum, row) => sum + toNumber(row.amount), 0)

    const savingsGoal = budget.savings.reduce((sum, row) => sum + toNumber(row.goal), 0)
    const savingsSaved = budget.savings.reduce((sum, row) => sum + toNumber(row.saved), 0)

    const categoryBudget = BUDGET_CATEGORIES.reduce(
      (sum, cat) => sum + toNumber(budget.categories[cat]?.budget),
      0,
    )
    const categorySpent = BUDGET_CATEGORIES.reduce(
      (sum, cat) => sum + toNumber(budget.categories[cat]?.spent),
      0,
    )

    const dailyLogTotal = budget.dailyLog.reduce((sum, row) => sum + toNumber(row.amount), 0)

    const leftOver = incomeActual - billsTotal - categorySpent - savingsSaved

    return {
      incomeExpected,
      incomeActual,
      billsTotal,
      billsPaidCount,
      billsPaidAmount,
      savingsGoal,
      savingsSaved,
      categoryBudget,
      categorySpent,
      dailyLogTotal,
      leftOver,
    }
  }, [budget])

  const mutateBudget = (updater, immediate = false) => {
    setBudget(
      (prev) => {
        const current = {
          income: Array.isArray(prev?.income) ? prev.income : [],
          bills: Array.isArray(prev?.bills) ? prev.bills : [],
          savings: Array.isArray(prev?.savings) ? prev.savings : [],
          categories: {
            ...createDefaultCategories(),
            ...(prev?.categories ?? {}),
          },
          dailyLog: Array.isArray(prev?.dailyLog) ? prev.dailyLog : [],
        }
        return updater(current)
      },
      { immediate },
    )
  }

  // Row helpers
  const addRow = (section, newRow) =>
    mutateBudget((curr) => ({ ...curr, [section]: [...curr[section], newRow] }), true)

  const updateRow = (section, id, field, value, immediate = false) =>
    mutateBudget(
      (curr) => ({
        ...curr,
        [section]: curr[section].map((row) => (row.id === id ? { ...row, [field]: value } : row)),
      }),
      immediate,
    )

  const removeRow = (section, id) =>
    mutateBudget(
      (curr) => ({ ...curr, [section]: curr[section].filter((row) => row.id !== id) }),
      true,
    )

  const updateCategory = (category, field, value) =>
    mutateBudget((curr) => ({
      ...curr,
      categories: {
        ...curr.categories,
        [category]: {
          ...curr.categories[category],
          [field]: value,
        },
      },
    }))

  const isNegativeLeftOver = totals.leftOver < 0

  return (
    <div className="space-y-5">
      {/* Header banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-oat/80 bg-paper px-5 py-4 shadow-[0_2px_16px_rgba(62,55,49,0.03)]">
        <div className="space-y-0.5">
          <h2 className="font-serif text-2xl font-normal text-ink">{month.name} budget</h2>
          <p className="text-xs text-ink-soft">
            Track income, bills, savings, 14 spending categories, and daily expenses. Totals and Month summary calculate automatically.
          </p>
        </div>
        <SaveBadge state={saveState} />
      </div>

      {/* Month summary (100% auto-calculated) */}
      <section
        data-testid="month-summary"
        className="rounded-3xl border border-oat/80 bg-sage/25 p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)] sm:p-6"
      >
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="font-serif text-2xl font-normal text-ink">Month summary</h3>
            <p className="text-[11px] text-ink-soft">
              Auto-calculated: Left over = Income (actual) − Bills − Spending − Savings
            </p>
          </div>
          <span className="rounded-full bg-paper/85 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">
            Formula · read-only
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-2xl border border-oat/75 bg-paper/95 p-4">
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-ink-muted">
              Income
            </p>
            <p className="mt-1.5 font-serif text-2xl tabular-nums text-ink">
              {formatMoney(totals.incomeActual)}
            </p>
            <p className="mt-0.5 text-[11px] tabular-nums text-ink-muted">
              Expected {formatMoney(totals.incomeExpected)}
            </p>
          </div>

          <div className="rounded-2xl border border-oat/75 bg-paper/95 p-4">
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-ink-muted">
              Bills
            </p>
            <p className="mt-1.5 font-serif text-2xl tabular-nums text-ink">
              {formatMoney(totals.billsTotal)}
            </p>
            <p className="mt-0.5 text-[11px] text-ink-muted">
              {totals.billsPaidCount}/{budget.bills.length} paid ({formatMoney(totals.billsPaidAmount)})
            </p>
          </div>

          <div className="rounded-2xl border border-oat/75 bg-paper/95 p-4">
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-ink-muted">
              Spending
            </p>
            <p className="mt-1.5 font-serif text-2xl tabular-nums text-ink">
              {formatMoney(totals.categorySpent)}
            </p>
            <p className="mt-0.5 text-[11px] tabular-nums text-ink-muted">
              Budget {formatMoney(totals.categoryBudget)}
            </p>
          </div>

          <div className="rounded-2xl border border-oat/75 bg-paper/95 p-4">
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-ink-muted">
              Savings
            </p>
            <p className="mt-1.5 font-serif text-2xl tabular-nums text-ink">
              {formatMoney(totals.savingsSaved)}
            </p>
            <p className="mt-0.5 text-[11px] tabular-nums text-ink-muted">
              Goal {formatMoney(totals.savingsGoal)}
            </p>
          </div>

          <div
            className={`rounded-2xl border p-4 ${
              isNegativeLeftOver
                ? 'border-blush-deep/35 bg-blush/55'
                : 'border-sage-deep/35 bg-sage/55'
            }`}
          >
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-ink-soft">
              Left over
            </p>
            <p
              className={`mt-1.5 font-serif text-2xl font-medium tabular-nums ${
                isNegativeLeftOver ? 'text-blush-deep' : 'text-sage-deep'
              }`}
            >
              {formatMoney(totals.leftOver)}
            </p>
            <p className="mt-0.5 text-[11px] text-ink-soft">
              {isNegativeLeftOver ? 'Over monthly income' : 'Unallocated balance'}
            </p>
          </div>
        </div>
      </section>

      {/* Income & Savings side by side */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Income */}
        <section className="flex flex-col rounded-3xl border border-oat/80 bg-paper p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)] sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="font-serif text-2xl font-normal text-ink">Income</h3>
              <p className="text-[11px] text-ink-muted">Source, expected, and actual received</p>
            </div>
            <button
              type="button"
              data-action="add-income"
              onClick={() => addRow('income', { id: createId(), source: '', expected: '', actual: '' })}
              className="shrink-0 rounded-full bg-sage/80 px-3.5 py-1.5 text-[11px] font-medium text-ink transition hover:bg-sage"
            >
              + Add row
            </button>
          </div>

          <div className="flex-1 overflow-x-auto">
            <table className="w-full min-w-[360px] text-left text-xs">
              <thead>
                <tr className="border-b border-oat/70 text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">
                  <th className="pb-2 pr-2">Source</th>
                  <th className="w-28 pb-2 px-1 text-right">Expected</th>
                  <th className="w-28 pb-2 px-1 text-right">Actual</th>
                  <th className="w-8 pb-2" aria-label="Actions" />
                </tr>
              </thead>
              <tbody className="divide-y divide-oat/45">
                {budget.income.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-xs italic text-ink-muted">
                      No income rows yet
                    </td>
                  </tr>
                ) : (
                  budget.income.map((row) => (
                    <tr key={row.id}>
                      <td className="py-2 pr-2">
                        <input
                          type="text"
                          value={row.source}
                          onChange={(e) => updateRow('income', row.id, 'source', e.target.value)}
                          aria-label="Income source"
                          placeholder="e.g. Salary"
                          className="w-full rounded-xl border border-oat/75 bg-cream/65 px-2.5 py-1.5 text-xs text-ink outline-none transition placeholder:text-ink-muted/60 focus:border-taupe focus:bg-paper"
                        />
                      </td>
                      <td className="py-2 px-1">
                        <NumberCellInput
                          value={row.expected}
                          onChange={(e) => updateRow('income', row.id, 'expected', e.target.value)}
                          ariaLabel="Income expected"
                        />
                      </td>
                      <td className="py-2 px-1">
                        <NumberCellInput
                          value={row.actual}
                          onChange={(e) => updateRow('income', row.id, 'actual', e.target.value)}
                          ariaLabel="Income actual"
                        />
                      </td>
                      <td className="py-2 pl-1 text-right">
                        <button
                          type="button"
                          onClick={() => removeRow('income', row.id)}
                          aria-label={`Remove income ${row.source || 'row'}`}
                          className="rounded-full px-1.5 py-0.5 text-sm leading-none text-ink-muted opacity-60 transition hover:bg-blush/60 hover:text-blush-deep hover:opacity-100"
                        >
                          ×
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              <tfoot>
                <tr className="border-t border-oat/80 font-medium text-ink">
                  <td className="pt-3 pr-2 text-[11px] uppercase tracking-[0.12em] text-ink-muted">
                    Total
                  </td>
                  <td className="pt-3 px-1 text-right tabular-nums">{formatMoney(totals.incomeExpected)}</td>
                  <td className="pt-3 px-1 text-right tabular-nums">{formatMoney(totals.incomeActual)}</td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        </section>

        {/* Savings */}
        <section className="flex flex-col rounded-3xl border border-oat/80 bg-paper p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)] sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="font-serif text-2xl font-normal text-ink">Savings</h3>
              <p className="text-[11px] text-ink-muted">Account, monthly goal, and amount saved</p>
            </div>
            <button
              type="button"
              data-action="add-saving"
              onClick={() => addRow('savings', { id: createId(), account: '', goal: '', saved: '' })}
              className="shrink-0 rounded-full bg-mist/90 px-3.5 py-1.5 text-[11px] font-medium text-ink transition hover:bg-mist"
            >
              + Add row
            </button>
          </div>

          <div className="flex-1 overflow-x-auto">
            <table className="w-full min-w-[360px] text-left text-xs">
              <thead>
                <tr className="border-b border-oat/70 text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">
                  <th className="pb-2 pr-2">Account</th>
                  <th className="w-28 pb-2 px-1 text-right">Goal</th>
                  <th className="w-28 pb-2 px-1 text-right">Saved</th>
                  <th className="w-8 pb-2" aria-label="Actions" />
                </tr>
              </thead>
              <tbody className="divide-y divide-oat/45">
                {budget.savings.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-xs italic text-ink-muted">
                      No savings rows yet
                    </td>
                  </tr>
                ) : (
                  budget.savings.map((row) => (
                    <tr key={row.id}>
                      <td className="py-2 pr-2">
                        <input
                          type="text"
                          value={row.account}
                          onChange={(e) => updateRow('savings', row.id, 'account', e.target.value)}
                          aria-label="Savings account"
                          placeholder="e.g. Emergency fund"
                          className="w-full rounded-xl border border-oat/75 bg-cream/65 px-2.5 py-1.5 text-xs text-ink outline-none transition placeholder:text-ink-muted/60 focus:border-taupe focus:bg-paper"
                        />
                      </td>
                      <td className="py-2 px-1">
                        <NumberCellInput
                          value={row.goal}
                          onChange={(e) => updateRow('savings', row.id, 'goal', e.target.value)}
                          ariaLabel="Savings goal"
                        />
                      </td>
                      <td className="py-2 px-1">
                        <NumberCellInput
                          value={row.saved}
                          onChange={(e) => updateRow('savings', row.id, 'saved', e.target.value)}
                          ariaLabel="Savings saved"
                        />
                      </td>
                      <td className="py-2 pl-1 text-right">
                        <button
                          type="button"
                          onClick={() => removeRow('savings', row.id)}
                          aria-label={`Remove savings ${row.account || 'row'}`}
                          className="rounded-full px-1.5 py-0.5 text-sm leading-none text-ink-muted opacity-60 transition hover:bg-blush/60 hover:text-blush-deep hover:opacity-100"
                        >
                          ×
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              <tfoot>
                <tr className="border-t border-oat/80 font-medium text-ink">
                  <td className="pt-3 pr-2 text-[11px] uppercase tracking-[0.12em] text-ink-muted">
                    Total
                  </td>
                  <td className="pt-3 px-1 text-right tabular-nums">{formatMoney(totals.savingsGoal)}</td>
                  <td className="pt-3 px-1 text-right tabular-nums">{formatMoney(totals.savingsSaved)}</td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        </section>
      </div>

      {/* Bills */}
      <section className="rounded-3xl border border-oat/80 bg-paper p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)] sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <h3 className="font-serif text-2xl font-normal text-ink">Bills</h3>
            <p className="text-[11px] text-ink-muted">Fixed monthly bills with due date and paid status</p>
          </div>
          <button
            type="button"
            data-action="add-bill"
            onClick={() => addRow('bills', { id: createId(), bill: '', due: '', amount: '', paid: false })}
            className="shrink-0 rounded-full bg-butter/85 px-3.5 py-1.5 text-[11px] font-medium text-ink transition hover:bg-butter"
          >
            + Add bill
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[460px] text-left text-xs">
            <thead>
              <tr className="border-b border-oat/70 text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">
                <th className="pb-2 pr-2">Bill</th>
                <th className="w-32 pb-2 px-1">Due</th>
                <th className="w-32 pb-2 px-1 text-right">Amount</th>
                <th className="w-20 pb-2 px-2 text-center">Paid</th>
                <th className="w-8 pb-2" aria-label="Actions" />
              </tr>
            </thead>
            <tbody className="divide-y divide-oat/45">
              {budget.bills.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-xs italic text-ink-muted">
                    No bills added yet
                  </td>
                </tr>
              ) : (
                budget.bills.map((row) => (
                  <tr key={row.id} className={row.paid ? 'bg-sage/15' : ''}>
                    <td className="py-2 pr-2">
                      <input
                        type="text"
                        value={row.bill}
                        onChange={(e) => updateRow('bills', row.id, 'bill', e.target.value)}
                        aria-label="Bill name"
                        placeholder="e.g. Rent, Internet"
                        className={`w-full rounded-xl border border-oat/75 bg-cream/65 px-2.5 py-1.5 text-xs outline-none transition placeholder:text-ink-muted/60 focus:border-taupe focus:bg-paper ${
                          row.paid ? 'text-ink-soft line-through' : 'text-ink'
                        }`}
                      />
                    </td>
                    <td className="py-2 px-1">
                      <input
                        type="text"
                        value={row.due}
                        onChange={(e) => updateRow('bills', row.id, 'due', e.target.value)}
                        aria-label="Bill due date"
                        placeholder="e.g. 1st / Jan 15"
                        className="w-full rounded-xl border border-oat/75 bg-cream/65 px-2.5 py-1.5 text-xs text-ink outline-none transition placeholder:text-ink-muted/60 focus:border-taupe focus:bg-paper"
                      />
                    </td>
                    <td className="py-2 px-1">
                      <NumberCellInput
                        value={row.amount}
                        onChange={(e) => updateRow('bills', row.id, 'amount', e.target.value)}
                        ariaLabel="Bill amount"
                      />
                    </td>
                    <td className="py-2 px-2 text-center">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={Boolean(row.paid)}
                        aria-label={`Mark bill paid ${row.bill || 'row'}`}
                        onClick={() => updateRow('bills', row.id, 'paid', !row.paid, true)}
                        className={`mx-auto flex h-5 w-5 items-center justify-center rounded-full border text-[11px] font-medium transition ${
                          row.paid
                            ? 'border-sage-deep bg-sage-deep text-paper'
                            : 'border-taupe/80 bg-paper text-transparent hover:border-sage-deep'
                        }`}
                      >
                        ✓
                      </button>
                    </td>
                    <td className="py-2 pl-1 text-right">
                      <button
                        type="button"
                        onClick={() => removeRow('bills', row.id)}
                        aria-label={`Remove bill ${row.bill || 'row'}`}
                        className="rounded-full px-1.5 py-0.5 text-sm leading-none text-ink-muted opacity-60 transition hover:bg-blush/60 hover:text-blush-deep hover:opacity-100"
                      >
                        ×
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            <tfoot>
              <tr className="border-t border-oat/80 font-medium text-ink">
                <td colSpan={2} className="pt-3 pr-2 text-[11px] uppercase tracking-[0.12em] text-ink-muted">
                  Total ({totals.billsPaidCount}/{budget.bills.length} paid)
                </td>
                <td className="pt-3 px-1 text-right tabular-nums">{formatMoney(totals.billsTotal)}</td>
                <td colSpan={2} />
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* Spending by category (14 fixed categories) */}
      <section className="rounded-3xl border border-oat/80 bg-paper p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)] sm:p-6">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="font-serif text-2xl font-normal text-ink">Spending by category</h3>
            <p className="text-[11px] text-ink-muted">
              14 fixed categories with planned budget, actual spent, and automatic remaining balance
            </p>
          </div>
          <span className="rounded-full bg-sand/75 px-3 py-1 text-[11px] font-medium text-ink-soft">
            14 categories
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-xs">
            <thead>
              <tr className="border-b border-oat/70 text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">
                <th className="pb-2 pr-3">Category</th>
                <th className="w-32 pb-2 px-1 text-right">Budget</th>
                <th className="w-32 pb-2 px-1 text-right">Spent</th>
                <th className="w-28 pb-2 px-2 text-right">Remaining</th>
                <th className="w-32 pb-2 pl-2">Progress</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-oat/45">
              {BUDGET_CATEGORIES.map((category) => {
                const entry = budget.categories[category] ?? { budget: '', spent: '' }
                const catBudget = toNumber(entry.budget)
                const catSpent = toNumber(entry.spent)
                const remaining = catBudget - catSpent
                const overspent = catSpent > catBudget && catBudget > 0
                const pct = catBudget > 0 ? Math.min(100, Math.round((catSpent / catBudget) * 100)) : 0

                return (
                  <tr key={category} data-category={category}>
                    <td className="py-2 pr-3 font-medium text-ink">{category}</td>
                    <td className="py-2 px-1">
                      <NumberCellInput
                        value={entry.budget}
                        onChange={(e) => updateCategory(category, 'budget', e.target.value)}
                        ariaLabel={`${category} budget`}
                      />
                    </td>
                    <td className="py-2 px-1">
                      <NumberCellInput
                        value={entry.spent}
                        onChange={(e) => updateCategory(category, 'spent', e.target.value)}
                        ariaLabel={`${category} spent`}
                      />
                    </td>
                    <td
                      className={`py-2 px-2 text-right font-medium tabular-nums ${
                        overspent || remaining < 0 ? 'text-blush-deep' : 'text-ink-soft'
                      }`}
                    >
                      {formatMoney(remaining)}
                    </td>
                    <td className="py-2 pl-2">
                      <div className="flex items-center gap-2">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-sand">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              overspent ? 'bg-blush-deep/80' : 'bg-sage-deep/75'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="w-8 text-right text-[10px] tabular-nums text-ink-muted">
                          {catBudget > 0 ? `${pct}%` : '—'}
                        </span>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
            <tfoot>
              <tr className="border-t border-oat/80 font-medium text-ink">
                <td className="pt-3 pr-3 text-[11px] uppercase tracking-[0.12em] text-ink-muted">
                  Total
                </td>
                <td className="pt-3 px-1 text-right tabular-nums">{formatMoney(totals.categoryBudget)}</td>
                <td className="pt-3 px-1 text-right tabular-nums">{formatMoney(totals.categorySpent)}</td>
                <td
                  className={`pt-3 px-2 text-right tabular-nums ${
                    totals.categoryBudget - totals.categorySpent < 0 ? 'text-blush-deep' : 'text-sage-deep'
                  }`}
                >
                  {formatMoney(totals.categoryBudget - totals.categorySpent)}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* Daily spending log */}
      <section className="rounded-3xl border border-oat/80 bg-paper p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)] sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif text-2xl font-normal text-ink">Daily spending log</h3>
            <p className="text-[11px] text-ink-muted">
              Record individual purchases as they happen (logged total is tracked separately from the 14 category totals above)
            </p>
          </div>
          <button
            type="button"
            data-action="add-expense"
            onClick={() => addRow('dailyLog', { id: createId(), date: '', item: '', amount: '' })}
            className="shrink-0 rounded-full bg-blush/75 px-3.5 py-1.5 text-[11px] font-medium text-ink transition hover:bg-blush"
          >
            + Add expense
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[460px] text-left text-xs">
            <thead>
              <tr className="border-b border-oat/70 text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">
                <th className="w-40 pb-2 pr-2">Date</th>
                <th className="pb-2 px-1">Item</th>
                <th className="w-32 pb-2 px-1 text-right">Amount</th>
                <th className="w-8 pb-2" aria-label="Actions" />
              </tr>
            </thead>
            <tbody className="divide-y divide-oat/45">
              {budget.dailyLog.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-xs italic text-ink-muted">
                    No expenses logged yet
                  </td>
                </tr>
              ) : (
                budget.dailyLog.map((row) => (
                  <tr key={row.id}>
                    <td className="py-2 pr-2">
                      <input
                        type="date"
                        value={row.date}
                        onChange={(e) => updateRow('dailyLog', row.id, 'date', e.target.value, true)}
                        aria-label="Expense date"
                        className="w-full rounded-xl border border-oat/75 bg-cream/65 px-2.5 py-1.5 text-xs text-ink outline-none transition focus:border-taupe focus:bg-paper"
                      />
                    </td>
                    <td className="py-2 px-1">
                      <input
                        type="text"
                        value={row.item}
                        onChange={(e) => updateRow('dailyLog', row.id, 'item', e.target.value)}
                        aria-label="Expense item"
                        placeholder="e.g. Groceries, Coffee"
                        className="w-full rounded-xl border border-oat/75 bg-cream/65 px-2.5 py-1.5 text-xs text-ink outline-none transition placeholder:text-ink-muted/60 focus:border-taupe focus:bg-paper"
                      />
                    </td>
                    <td className="py-2 px-1">
                      <NumberCellInput
                        value={row.amount}
                        onChange={(e) => updateRow('dailyLog', row.id, 'amount', e.target.value)}
                        ariaLabel="Expense amount"
                      />
                    </td>
                    <td className="py-2 pl-1 text-right">
                      <button
                        type="button"
                        onClick={() => removeRow('dailyLog', row.id)}
                        aria-label={`Remove expense ${row.item || 'row'}`}
                        className="rounded-full px-1.5 py-0.5 text-sm leading-none text-ink-muted opacity-60 transition hover:bg-blush/60 hover:text-blush-deep hover:opacity-100"
                      >
                        ×
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            <tfoot>
              <tr className="border-t border-oat/80 font-medium text-ink">
                <td colSpan={2} className="pt-3 pr-2 text-[11px] uppercase tracking-[0.12em] text-ink-muted">
                  Logged total ({budget.dailyLog.length} {budget.dailyLog.length === 1 ? 'entry' : 'entries'})
                </td>
                <td className="pt-3 px-1 text-right tabular-nums">{formatMoney(totals.dailyLogTotal)}</td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </div>
  )
}
