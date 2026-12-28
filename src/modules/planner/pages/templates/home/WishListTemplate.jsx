import { createId, usePlannerStorage } from '../../../hooks/usePlannerStorage'
import { CheckboxCircle, DeleteBtn, NumberInput, PillButton, TextInput, TplCard } from '../shared'

export default function WishListTemplate({ slug }) {
  const [rows, setRows] = usePlannerStorage(`template-${slug}`, [])
  const list = Array.isArray(rows) ? rows : []

  const addRow = () => {
    setRows(
      (prev) => [
        ...(Array.isArray(prev) ? prev : []),
        { id: createId(), item: '', where: '', price: '', priority: 'medium', bought: false },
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
      title="Wish list"
      subtitle="Collect thoughtful things to save up for, prioritized calmly."
      action={<PillButton onClick={addRow}>+ Add item</PillButton>}
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead>
            <tr className="border-b border-oat/70 text-[10px] font-medium uppercase tracking-[0.12em] text-ink-muted">
              <th className="w-14 pb-2 text-center">Bought</th>
              <th className="pb-2 pr-2">Item</th>
              <th className="w-40 pb-2 px-1">Where to buy</th>
              <th className="w-28 pb-2 px-1 text-right">Price</th>
              <th className="w-28 pb-2 px-1">Priority</th>
              <th className="w-8 pb-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-oat/45">
            {list.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center italic text-ink-muted">No items on your wish list yet</td>
              </tr>
            ) : (
              list.map((row) => (
                <tr key={row.id} className={row.bought ? 'bg-sage/20' : ''}>
                  <td className="py-2 text-center">
                    <CheckboxCircle
                      checked={Boolean(row.bought)}
                      onChange={() => updateRow(row.id, 'bought', !row.bought, true)}
                      ariaLabel={`Mark ${row.item || 'item'} bought`}
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <TextInput
                      value={row.item}
                      onChange={(e) => updateRow(row.id, 'item', e.target.value)}
                      ariaLabel="Wish list item"
                      placeholder="Item name…"
                      className={`w-full ${row.bought ? 'line-through opacity-70' : ''}`}
                    />
                  </td>
                  <td className="py-2 px-1">
                    <TextInput
                      value={row.where}
                      onChange={(e) => updateRow(row.id, 'where', e.target.value)}
                      ariaLabel="Where to buy"
                      placeholder="Store / link"
                      className="w-full"
                    />
                  </td>
                  <td className="py-2 px-1">
                    <NumberInput
                      value={row.price}
                      onChange={(e) => updateRow(row.id, 'price', e.target.value)}
                      ariaLabel="Price"
                      className="w-full"
                    />
                  </td>
                  <td className="py-2 px-1">
                    <select
                      value={row.priority}
                      onChange={(e) => updateRow(row.id, 'priority', e.target.value, true)}
                      aria-label="Priority"
                      className={`w-full rounded-xl border border-oat/75 px-2.5 py-1.5 text-xs font-medium outline-none ${
                        row.priority === 'high'
                          ? 'bg-blush/55 text-blush-deep'
                          : row.priority === 'low'
                            ? 'bg-mist/55 text-ink-soft'
                            : 'bg-butter/55 text-ink'
                      }`}
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </td>
                  <td className="py-2 text-right">
                    <DeleteBtn onClick={() => removeRow(row.id)} ariaLabel="Delete item" />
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
