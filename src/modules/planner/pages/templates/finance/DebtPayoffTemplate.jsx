import { createId, usePlannerStorage } from '../../../hooks/usePlannerStorage'
import { DeleteBtn, NumberInput, PillButton, TextInput, TplCard, formatNumber, toNum } from '../shared'

function createDebt() {
  return {
    id: createId(),
    name: '',
    startingBalance: '',
    interestRate: '',
    payments: [],
  }
}

export default function DebtPayoffTemplate({ slug }) {
  const [debts, setDebts] = usePlannerStorage(`template-${slug}`, () => [createDebt()])
  const list = Array.isArray(debts) ? debts : []

  const addDebt = () => setDebts((prev) => [...(Array.isArray(prev) ? prev : []), createDebt()], { immediate: true })
  const removeDebt = (id) => setDebts((prev) => prev.filter((d) => d.id !== id), { immediate: true })

  const updateDebt = (id, field, value) => {
    setDebts((prev) => prev.map((d) => (d.id === id ? { ...d, [field]: value } : d)))
  }

  const addPayment = (debtId) => {
    setDebts(
      (prev) =>
        prev.map((d) =>
          d.id === debtId
            ? {
                ...d,
                payments: [
                  ...(d.payments ?? []),
                  { id: createId(), date: '', payment: '', interest: '' },
                ],
              }
            : d,
        ),
      { immediate: true },
    )
  }

  const updatePayment = (debtId, payId, field, value, immediate = false) => {
    setDebts(
      (prev) =>
        prev.map((d) =>
          d.id === debtId
            ? {
                ...d,
                payments: (d.payments ?? []).map((p) => (p.id === payId ? { ...p, [field]: value } : p)),
              }
            : d,
        ),
      { immediate },
    )
  }

  const removePayment = (debtId, payId) => {
    setDebts(
      (prev) =>
        prev.map((d) =>
          d.id === debtId ? { ...d, payments: (d.payments ?? []).filter((p) => p.id !== payId) } : d,
        ),
      { immediate: true },
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-xs text-ink-soft">
          Track each debt separately. Balance left recalculates automatically after each payment (balance + interest − payment).
        </p>
        <PillButton onClick={addDebt}>+ Add debt</PillButton>
      </div>

      {list.length === 0 ? (
        <TplCard>
          <p className="py-6 text-center text-xs italic text-ink-muted">No debts tracked yet.</p>
        </TplCard>
      ) : (
        list.map((debt, idx) => {
          const startBal = toNum(debt.startingBalance)
          let runningBalance = startBal
          const computedRows = (debt.payments ?? []).map((p) => {
            const pay = toNum(p.payment)
            const interest = toNum(p.interest)
            runningBalance = Math.max(0, runningBalance + interest - pay)
            return { ...p, balanceLeft: runningBalance }
          })
          const paidPct = startBal > 0 ? Math.min(100, Math.max(0, Math.round(((startBal - runningBalance) / startBal) * 100))) : 0

          return (
            <TplCard
              key={debt.id}
              title={`Debt ${idx + 1}${debt.name ? ` · ${debt.name}` : ''}`}
              tone={idx % 2 === 0 ? 'bg-paper' : 'bg-sand/30'}
              action={
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-sage/60 px-3 py-1 text-[11px] font-medium text-ink-soft">
                    Left: {formatNumber(runningBalance)} ({paidPct}% paid)
                  </span>
                  <DeleteBtn onClick={() => removeDebt(debt.id)} ariaLabel={`Delete debt ${debt.name || idx + 1}`} />
                </div>
              }
            >
              <div className="mb-4 grid gap-3 sm:grid-cols-3">
                <label className="block space-y-1">
                  <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">Debt name</span>
                  <TextInput
                    value={debt.name}
                    onChange={(e) => updateDebt(debt.id, 'name', e.target.value)}
                    ariaLabel="Debt name"
                    placeholder="e.g. Student loan, Credit card"
                    className="w-full"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">Starting balance</span>
                  <NumberInput
                    value={debt.startingBalance}
                    onChange={(e) => updateDebt(debt.id, 'startingBalance', e.target.value)}
                    ariaLabel="Starting balance"
                    className="w-full"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">Interest rate (%)</span>
                  <NumberInput
                    value={debt.interestRate}
                    onChange={(e) => updateDebt(debt.id, 'interestRate', e.target.value)}
                    ariaLabel="Interest rate"
                    placeholder="0.00"
                    className="w-full"
                  />
                </label>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[480px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-oat/70 text-[10px] font-medium uppercase tracking-[0.12em] text-ink-muted">
                      <th className="w-40 pb-2 pr-2">Date</th>
                      <th className="pb-2 px-1 text-right">Payment</th>
                      <th className="pb-2 px-1 text-right">Interest</th>
                      <th className="pb-2 px-2 text-right">Balance left</th>
                      <th className="w-8 pb-2" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-oat/45">
                    {computedRows.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-5 text-center italic text-ink-muted">
                          No payments recorded yet
                        </td>
                      </tr>
                    ) : (
                      computedRows.map((p) => (
                        <tr key={p.id}>
                          <td className="py-1.5 pr-2">
                            <input
                              type="date"
                              value={p.date}
                              onChange={(e) => updatePayment(debt.id, p.id, 'date', e.target.value, true)}
                              aria-label="Payment date"
                              className="w-full rounded-xl border border-oat/75 bg-cream/65 px-2.5 py-1.5 text-xs text-ink outline-none focus:border-taupe focus:bg-paper"
                            />
                          </td>
                          <td className="py-1.5 px-1">
                            <NumberInput
                              value={p.payment}
                              onChange={(e) => updatePayment(debt.id, p.id, 'payment', e.target.value)}
                              ariaLabel="Payment amount"
                              className="w-full"
                            />
                          </td>
                          <td className="py-1.5 px-1">
                            <NumberInput
                              value={p.interest}
                              onChange={(e) => updatePayment(debt.id, p.id, 'interest', e.target.value)}
                              ariaLabel="Interest amount"
                              className="w-full"
                            />
                          </td>
                          <td className="py-1.5 px-2 text-right font-medium tabular-nums text-ink">
                            {formatNumber(p.balanceLeft)}
                          </td>
                          <td className="py-1.5 text-right">
                            <DeleteBtn onClick={() => removePayment(debt.id, p.id)} ariaLabel="Delete payment" />
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="mt-3">
                <PillButton onClick={() => addPayment(debt.id)} tone="bg-butter/80 hover:bg-butter">
                  + Add payment
                </PillButton>
              </div>
            </TplCard>
          )
        })
      )}
    </div>
  )
}
