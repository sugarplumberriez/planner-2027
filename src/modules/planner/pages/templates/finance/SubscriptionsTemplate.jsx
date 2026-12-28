import { createId, usePlannerStorage } from '../../../hooks/usePlannerStorage'
import { DeleteBtn, NumberInput, PillButton, TextInput, TplCard, formatNumber, toNum } from '../shared'

export default function SubscriptionsTemplate({ slug }) {
  const [rows, setRows] = usePlannerStorage(`template-${slug}`, [])
  const list = Array.isArray(rows) ? rows : []

  const monthlyEquivalent = list
    .filter((r) => r.status !== 'cancel')
    .reduce((sum, r) => sum + (r.cycle === 'yearly' ? toNum(r.cost) / 12 : toNum(r.cost)), 0)

  const addRow = () => {
    setRows(
      (prev) => [
        ...(Array.isArray(prev) ? prev : []),
        { id: createId(), service: '', cost: '', cycle: 'monthly', renewalDate: '', status: 'keep' },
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
      title="Active subscriptions"
      subtitle={`Estimated monthly total (active/keep only): ${formatNumber(monthlyEquivalent)}`}
      action={<PillButton onClick={addRow}>+ Add subscription</PillButton>}
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-xs">
          <thead>
            <tr className="border-b border-oat/70 text-[10px] font-medium uppercase tracking-[0.12em] text-ink-muted">
              <th className="pb-2 pr-2">Service</th>
              <th className="w-28 pb-2 px-1 text-right">Cost</th>
              <th className="w-32 pb-2 px-1">Billing cycle</th>
              <th className="w-36 pb-2 px-1">Renewal date</th>
              <th className="w-28 pb-2 px-1">Status</th>
              <th className="w-8 pb-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-oat/45">
            {list.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center italic text-ink-muted">No subscriptions yet</td>
              </tr>
            ) : (
              list.map((row) => (
                <tr key={row.id} className={row.status === 'cancel' ? 'opacity-65' : ''}>
                  <td className="py-2 pr-2">
                    <TextInput
                      value={row.service}
                      onChange={(e) => updateRow(row.id, 'service', e.target.value)}
                      ariaLabel="Service name"
                      placeholder="e.g. Music, Cloud storage"
                      className="w-full"
                    />
                  </td>
                  <td className="py-2 px-1">
                    <NumberInput
                      value={row.cost}
                      onChange={(e) => updateRow(row.id, 'cost', e.target.value)}
                      ariaLabel="Subscription cost"
                      className="w-full"
                    />
                  </td>
                  <td className="py-2 px-1">
                    <select
                      value={row.cycle}
                      onChange={(e) => updateRow(row.id, 'cycle', e.target.value, true)}
                      aria-label="Billing cycle"
                      className="w-full rounded-xl border border-oat/75 bg-cream/65 px-2.5 py-1.5 text-xs text-ink outline-none focus:border-taupe focus:bg-paper"
                    >
                      <option value="monthly">Monthly</option>
                      <option value="yearly">Yearly</option>
                    </select>
                  </td>
                  <td className="py-2 px-1">
                    <input
                      type="date"
                      value={row.renewalDate}
                      onChange={(e) => updateRow(row.id, 'renewalDate', e.target.value, true)}
                      aria-label="Renewal date"
                      className="w-full rounded-xl border border-oat/75 bg-cream/65 px-2.5 py-1.5 text-xs text-ink outline-none focus:border-taupe focus:bg-paper"
                    />
                  </td>
                  <td className="py-2 px-1">
                    <select
                      value={row.status}
                      onChange={(e) => updateRow(row.id, 'status', e.target.value, true)}
                      aria-label="Status"
                      className={`w-full rounded-xl border px-2.5 py-1.5 text-xs font-medium outline-none ${
                        row.status === 'cancel'
                          ? 'border-blush-deep/35 bg-blush/50 text-blush-deep'
                          : 'border-sage-deep/35 bg-sage/50 text-sage-deep'
                      }`}
                    >
                      <option value="keep">Keep</option>
                      <option value="cancel">Cancel</option>
                    </select>
                  </td>
                  <td className="py-2 text-right">
                    <DeleteBtn onClick={() => removeRow(row.id)} ariaLabel={`Delete ${row.service || 'subscription'}`} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </TplCard>
  )
}
