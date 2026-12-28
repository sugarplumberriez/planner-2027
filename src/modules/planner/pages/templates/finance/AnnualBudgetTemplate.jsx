import { createId, usePlannerStorage } from '../../../hooks/usePlannerStorage'
import { DeleteBtn, MONTHS_SHORT, PillButton, TplCard, formatNumber, toNum } from '../shared'

function createInitial() {
  return {
    rows: [
      { id: createId(), category: 'Income', values: Array(12).fill('') },
      { id: createId(), category: 'Housing', values: Array(12).fill('') },
      { id: createId(), category: 'Groceries', values: Array(12).fill('') },
    ],
  }
}

export default function AnnualBudgetTemplate({ slug }) {
  const [data, setData] = usePlannerStorage(`template-${slug}`, createInitial)
  const rows = Array.isArray(data?.rows) ? data.rows : []

  const monthTotals = MONTHS_SHORT.map((_, mIdx) =>
    rows.reduce((sum, r) => sum + toNum(r.values?.[mIdx]), 0),
  )
  const grandTotal = monthTotals.reduce((a, b) => a + b, 0)

  const addRow = () => {
    setData(
      (prev) => ({
        rows: [...(prev?.rows ?? []), { id: createId(), category: '', values: Array(12).fill('') }],
      }),
      { immediate: true },
    )
  }

  const removeRow = (id) => {
    setData((prev) => ({ rows: (prev?.rows ?? []).filter((r) => r.id !== id) }), { immediate: true })
  }

  const updateCategory = (id, category) => {
    setData((prev) => ({
      rows: (prev?.rows ?? []).map((r) => (r.id === id ? { ...r, category } : r)),
    }))
  }

  const updateValue = (id, mIdx, val) => {
    setData((prev) => ({
      rows: (prev?.rows ?? []).map((r) => {
        if (r.id !== id) return r
        const next = Array.from({ length: 12 }, (_, i) => r.values?.[i] ?? '')
        next[mIdx] = val
        return { ...r, values: next }
      }),
    }))
  }

  return (
    <TplCard
      title="Annual overview (12 months)"
      subtitle="Add custom categories and enter monthly figures. Row and column totals calculate automatically."
      action={<PillButton onClick={addRow} dataAction="add-category">+ Add category</PillButton>}
    >
      <div className="overflow-x-auto pb-2">
        <table className="w-full min-w-[840px] border-separate border-spacing-y-1 text-left text-xs">
          <thead>
            <tr className="text-[10px] font-medium uppercase tracking-[0.12em] text-ink-muted">
              <th className="sticky left-0 z-10 min-w-[125px] bg-paper pr-1.5 pb-2">Category</th>
              {MONTHS_SHORT.map((m) => (
                <th key={m} className="min-w-[52px] px-0.5 pb-2 text-right">
                  {m}
                </th>
              ))}
              <th className="min-w-[74px] pl-1.5 pb-2 text-right text-ink">Total</th>
              <th className="w-6 pb-2" />
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={15} className="rounded-2xl border border-dashed border-oat bg-cream/60 py-8 text-center italic text-ink-muted">
                  No categories yet — click “+ Add category” to begin.
                </td>
              </tr>
            ) : (
              rows.map((row) => {
                const rowTotal = MONTHS_SHORT.reduce((s, _, i) => s + toNum(row.values?.[i]), 0)
                return (
                  <tr key={row.id}>
                    <td className="sticky left-0 z-10 bg-paper pr-2 py-0.5">
                      <input
                        type="text"
                        value={row.category}
                        onChange={(e) => updateCategory(row.id, e.target.value)}
                        aria-label="Category name"
                        placeholder="Category…"
                        className="w-full rounded-xl border border-oat/75 bg-cream/65 px-2.5 py-1.5 text-xs font-medium text-ink outline-none focus:border-taupe focus:bg-paper"
                      />
                    </td>
                    {MONTHS_SHORT.map((m, mIdx) => (
                      <td key={m} className="px-0.5 py-0.5">
                        <input
                          type="number"
                          step="0.01"
                          value={row.values?.[mIdx] ?? ''}
                          onChange={(e) => updateValue(row.id, mIdx, e.target.value)}
                          aria-label={`${row.category || 'Category'} ${m}`}
                          placeholder="0"
                          className="w-full rounded-lg border border-oat/65 bg-paper px-1.5 py-1.5 text-right text-[11px] tabular-nums text-ink outline-none focus:border-taupe"
                        />
                      </td>
                    ))}
                    <td className="pl-2 text-right font-medium tabular-nums text-ink">
                      {formatNumber(rowTotal)}
                    </td>
                    <td className="pl-1 text-right">
                      <DeleteBtn onClick={() => removeRow(row.id)} ariaLabel={`Delete ${row.category || 'row'}`} />
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
          <tfoot>
            <tr className="font-medium text-ink">
              <td className="sticky left-0 z-10 border-t border-oat/80 bg-paper pt-3 pr-2 text-[11px] uppercase tracking-[0.12em] text-ink-muted">
                Month total
              </td>
              {monthTotals.map((t, i) => (
                <td key={MONTHS_SHORT[i]} className="border-t border-oat/80 px-1 pt-3 text-right text-[11px] tabular-nums">
                  {formatNumber(t, 0)}
                </td>
              ))}
              <td className="border-t border-oat/80 pl-2 pt-3 text-right tabular-nums text-sage-deep">
                {formatNumber(grandTotal)}
              </td>
              <td className="border-t border-oat/80" />
            </tr>
          </tfoot>
        </table>
      </div>
    </TplCard>
  )
}
