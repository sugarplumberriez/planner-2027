import { createId, usePlannerStorage } from '../../../hooks/usePlannerStorage'
import { CheckboxCircle, DeleteBtn, MONTHS_SHORT, PillButton, TextInput, TplCard } from '../shared'

function createInitial() {
  return [
    { id: createId(), name: 'Rent', months: {} },
    { id: createId(), name: 'Internet', months: {} },
    { id: createId(), name: 'Electricity', months: {} },
  ]
}

export default function BillTrackerTemplate({ slug }) {
  const [bills, setBills] = usePlannerStorage(`template-${slug}`, createInitial)
  const list = Array.isArray(bills) ? bills : []

  const addBill = () => {
    setBills((prev) => [...(Array.isArray(prev) ? prev : []), { id: createId(), name: '', months: {} }], { immediate: true })
  }

  const renameBill = (id, name) => {
    setBills((prev) => prev.map((b) => (b.id === id ? { ...b, name } : b)))
  }

  const toggleMonth = (id, monthIdx) => {
    setBills(
      (prev) =>
        prev.map((b) => {
          if (b.id !== id) return b
          const next = { ...(b.months ?? {}) }
          if (next[monthIdx]) delete next[monthIdx]
          else next[monthIdx] = true
          return { ...b, months: next }
        }),
      { immediate: true },
    )
  }

  const removeBill = (id) => setBills((prev) => prev.filter((b) => b.id !== id), { immediate: true })

  return (
    <TplCard
      title="Annual bill checklist"
      subtitle="Check off each recurring bill across all 12 months."
      action={<PillButton onClick={addBill}>+ Add bill</PillButton>}
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-xs">
          <thead>
            <tr className="border-b border-oat/70 text-[10px] font-medium uppercase tracking-[0.12em] text-ink-muted">
              <th className="sticky left-0 z-10 min-w-[180px] bg-paper pr-2 pb-2.5">Bill</th>
              {MONTHS_SHORT.map((m) => (
                <th key={m} className="pb-2.5 text-center">{m}</th>
              ))}
              <th className="w-16 pb-2.5 text-right">Paid</th>
              <th className="w-8 pb-2.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-oat/45">
            {list.length === 0 ? (
              <tr>
                <td colSpan={15} className="py-8 text-center italic text-ink-muted">No bills added yet</td>
              </tr>
            ) : (
              list.map((bill) => {
                const paidCount = MONTHS_SHORT.filter((_, i) => bill.months?.[i]).length
                return (
                  <tr key={bill.id}>
                    <td className="sticky left-0 z-10 bg-paper py-2 pr-2">
                      <TextInput
                        value={bill.name}
                        onChange={(e) => renameBill(bill.id, e.target.value)}
                        ariaLabel="Bill name"
                        placeholder="Bill name…"
                        className="w-full font-medium"
                      />
                    </td>
                    {MONTHS_SHORT.map((m, mIdx) => (
                      <td key={m} className="py-2 text-center">
                        <CheckboxCircle
                          checked={Boolean(bill.months?.[mIdx])}
                          onChange={() => toggleMonth(bill.id, mIdx)}
                          ariaLabel={`${bill.name || 'Bill'} paid in ${m}`}
                        />
                      </td>
                    ))}
                    <td className="py-2 text-right font-medium tabular-nums text-ink-soft">
                      {paidCount}/12
                    </td>
                    <td className="py-2 text-right">
                      <DeleteBtn onClick={() => removeBill(bill.id)} ariaLabel={`Delete ${bill.name || 'bill'}`} />
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </TplCard>
  )
}
