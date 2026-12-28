import { useState } from 'react'
import { BUDGET_CATEGORIES } from '../../../data/calendar2027.ts'
import { createId, usePlannerStorage } from '../../../hooks/usePlannerStorage'
import { DeleteBtn, NumberInput, PillButton, TextInput, TplCard, formatNumber, toNum } from '../shared'

export default function ExpenseLogTemplate({ slug }) {
  const [rows, setRows] = usePlannerStorage(`template-${slug}`, [])
  const [filterCat, setFilterCat] = useState('All')
  const list = Array.isArray(rows) ? rows : []

  const filtered = filterCat === 'All' ? list : list.filter((r) => r.category === filterCat)
  const total = filtered.reduce((sum, r) => sum + toNum(r.amount), 0)

  const addRow = () => {
    setRows(
      (prev) => [
        ...(Array.isArray(prev) ? prev : []),
        {
          id: createId(),
          date: '',
          item: '',
          category: filterCat === 'All' ? BUDGET_CATEGORIES[0] : filterCat,
          paidBy: '',
          amount: '',
        },
      ],
      { immediate: true },
    )
  }

  const updateRow = (id, field, value, immediate = false) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)), { immediate })
  }

  const removeRow = (id) => setRows((prev) => prev.filter((r) => r.id !== id), { immediate: true })

  return (
    <TplCard
      title="Expense log"
      subtitle="Log expenses and filter by category."
      action={
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filterCat}
            onChange={(e) => setFilterCat(e.target.value)}
            aria-label="Filter by category"
            className="rounded-full border border-oat bg-cream px-3 py-1.5 text-xs text-ink outline-none focus:border-taupe"
          >
            <option value="All">All categories</option>
            {BUDGET_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <PillButton onClick={addRow}>+ Add expense</PillButton>
        </div>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-xs">
          <thead>
            <tr className="border-b border-oat/70 text-[10px] font-medium uppercase tracking-[0.12em] text-ink-muted">
              <th className="w-36 pb-2 pr-2">Date</th>
              <th className="pb-2 px-1">Item</th>
              <th className="w-36 pb-2 px-1">Category</th>
              <th className="w-32 pb-2 px-1">Paid by</th>
              <th className="w-28 pb-2 px-1 text-right">Amount</th>
              <th className="w-8 pb-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-oat/45">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center italic text-ink-muted">
                  No expenses{filterCat !== 'All' ? ` in ${filterCat}` : ''} yet
                </td>
              </tr>
            ) : (
              filtered.map((row) => (
                <tr key={row.id}>
                  <td className="py-2 pr-2">
                    <input
                      type="date"
                      value={row.date}
                      onChange={(e) => updateRow(row.id, 'date', e.target.value, true)}
                      aria-label="Expense date"
                      className="w-full rounded-xl border border-oat/75 bg-cream/65 px-2.5 py-1.5 text-xs text-ink outline-none focus:border-taupe focus:bg-paper"
                    />
                  </td>
                  <td className="py-2 px-1">
                    <TextInput
                      value={row.item}
                      onChange={(e) => updateRow(row.id, 'item', e.target.value)}
                      ariaLabel="Expense item"
                      placeholder="What was it?"
                      className="w-full"
                    />
                  </td>
                  <td className="py-2 px-1">
                    <select
                      value={row.category}
                      onChange={(e) => updateRow(row.id, 'category', e.target.value, true)}
                      aria-label="Expense category"
                      className="w-full rounded-xl border border-oat/75 bg-cream/65 px-2.5 py-1.5 text-xs text-ink outline-none focus:border-taupe focus:bg-paper"
                    >
                      {BUDGET_CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2 px-1">
                    <TextInput
                      value={row.paidBy}
                      onChange={(e) => updateRow(row.id, 'paidBy', e.target.value)}
                      ariaLabel="Paid by"
                      placeholder="Card / Cash"
                      className="w-full"
                    />
                  </td>
                  <td className="py-2 px-1">
                    <NumberInput
                      value={row.amount}
                      onChange={(e) => updateRow(row.id, 'amount', e.target.value)}
                      ariaLabel="Amount"
                      className="w-full"
                    />
                  </td>
                  <td className="py-2 text-right">
                    <DeleteBtn onClick={() => removeRow(row.id)} ariaLabel="Delete expense" />
                  </td>
                </tr>
              ))
            )}
          </tbody>
          <tfoot>
            <tr className="border-t border-oat/80 font-medium text-ink">
              <td colSpan={4} className="pt-3 text-[11px] uppercase tracking-[0.12em] text-ink-muted">
                Total ({filtered.length} {filtered.length === 1 ? 'item' : 'items'})
              </td>
              <td className="pt-3 px-1 text-right tabular-nums">{formatNumber(total)}</td>
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
    </TplCard>
  )
}
