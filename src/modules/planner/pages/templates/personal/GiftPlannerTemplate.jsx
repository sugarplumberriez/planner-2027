import { createId, usePlannerStorage } from '../../../hooks/usePlannerStorage'
import { CheckboxCircle, DeleteBtn, NumberInput, PillButton, TextInput, TplCard, formatNumber, toNum } from '../shared'

export default function GiftPlannerTemplate({ slug }) {
  const [rows, setRows] = usePlannerStorage(`template-${slug}`, [])
  const list = Array.isArray(rows) ? rows : []
  const totalBudget = list.reduce((s, r) => s + toNum(r.budget), 0)

  const addRow = () => {
    setRows(
      (prev) => [
        ...(Array.isArray(prev) ? prev : []),
        { id: createId(), person: '', occasion: '', idea: '', budget: '', bought: false, wrapped: false },
      ],
      { immediate: true },
    )
  }

  const updateRow = (id, field, value, immediate = false) =>
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)), { immediate })

  const removeRow = (id) => setRows((prev) => prev.filter((r) => r.id !== id), { immediate: true })

  return (
    <TplCard
      title="Gift planner"
      subtitle={`Total planned gift budget: ${formatNumber(totalBudget)}`}
      action={<PillButton onClick={addRow}>+ Add gift</PillButton>}
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px] text-left text-xs">
          <thead>
            <tr className="border-b border-oat/70 text-[10px] font-medium uppercase tracking-[0.12em] text-ink-muted">
              <th className="w-36 pb-2 pr-2">Person</th>
              <th className="w-32 pb-2 px-1">Occasion</th>
              <th className="pb-2 px-1">Idea</th>
              <th className="w-28 pb-2 px-1 text-right">Budget</th>
              <th className="w-16 pb-2 px-1 text-center">Bought</th>
              <th className="w-16 pb-2 px-1 text-center">Wrapped</th>
              <th className="w-8 pb-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-oat/45">
            {list.length === 0 ? (
              <tr><td colSpan={7} className="py-8 text-center italic text-ink-muted">No gifts planned yet</td></tr>
            ) : (
              list.map((row) => (
                <tr key={row.id} className={row.wrapped ? 'bg-sage/20' : ''}>
                  <td className="py-2 pr-2"><TextInput value={row.person} onChange={(e) => updateRow(row.id, 'person', e.target.value)} ariaLabel="Person" placeholder="Name" className="w-full font-medium" /></td>
                  <td className="py-2 px-1"><TextInput value={row.occasion} onChange={(e) => updateRow(row.id, 'occasion', e.target.value)} ariaLabel="Occasion" placeholder="Birthday…" className="w-full" /></td>
                  <td className="py-2 px-1"><TextInput value={row.idea} onChange={(e) => updateRow(row.id, 'idea', e.target.value)} ariaLabel="Gift idea" placeholder="Thoughtful gift idea…" className="w-full" /></td>
                  <td className="py-2 px-1"><NumberInput value={row.budget} onChange={(e) => updateRow(row.id, 'budget', e.target.value)} ariaLabel="Gift budget" className="w-full" /></td>
                  <td className="py-2 text-center"><CheckboxCircle checked={Boolean(row.bought)} onChange={() => updateRow(row.id, 'bought', !row.bought, true)} ariaLabel="Bought" /></td>
                  <td className="py-2 text-center"><CheckboxCircle checked={Boolean(row.wrapped)} onChange={() => updateRow(row.id, 'wrapped', !row.wrapped, true)} ariaLabel="Wrapped" /></td>
                  <td className="py-2 text-right"><DeleteBtn onClick={() => removeRow(row.id)} ariaLabel="Delete gift" /></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </TplCard>
  )
}
