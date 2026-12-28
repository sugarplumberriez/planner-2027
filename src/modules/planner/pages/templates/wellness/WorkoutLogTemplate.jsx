import { createId, usePlannerStorage } from '../../../hooks/usePlannerStorage'
import { DeleteBtn, PillButton, TextInput, TplCard } from '../shared'

export default function WorkoutLogTemplate({ slug }) {
  const [rows, setRows] = usePlannerStorage(`template-${slug}`, [])
  const list = Array.isArray(rows) ? rows : []

  const addRow = () => {
    setRows(
      (prev) => [
        ...(Array.isArray(prev) ? prev : []),
        { id: createId(), date: '', exercise: '', sets: '', reps: '', weight: '', feeling: '' },
      ],
      { immediate: true },
    )
  }

  const updateRow = (id, field, value, immediate = false) =>
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)), { immediate })

  const removeRow = (id) => setRows((prev) => prev.filter((r) => r.id !== id), { immediate: true })

  return (
    <TplCard
      title="Workout log"
      subtitle="Record sets, reps, weights, and how each exercise felt."
      action={<PillButton onClick={addRow}>+ Add entry</PillButton>}
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px] text-left text-xs">
          <thead>
            <tr className="border-b border-oat/70 text-[10px] font-medium uppercase tracking-[0.12em] text-ink-muted">
              <th className="w-36 pb-2 pr-2">Date</th>
              <th className="pb-2 px-1">Exercise</th>
              <th className="w-20 pb-2 px-1 text-center">Sets</th>
              <th className="w-20 pb-2 px-1 text-center">Reps</th>
              <th className="w-24 pb-2 px-1 text-center">Weight</th>
              <th className="w-44 pb-2 px-1">How it felt</th>
              <th className="w-8 pb-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-oat/45">
            {list.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center italic text-ink-muted">No workout entries logged yet</td>
              </tr>
            ) : (
              list.map((row) => (
                <tr key={row.id}>
                  <td className="py-2 pr-2">
                    <input
                      type="date"
                      value={row.date}
                      onChange={(e) => updateRow(row.id, 'date', e.target.value, true)}
                      aria-label="Workout date"
                      className="w-full rounded-xl border border-oat/75 bg-cream/65 px-2.5 py-1.5 text-xs text-ink outline-none focus:border-taupe focus:bg-paper"
                    />
                  </td>
                  <td className="py-2 px-1">
                    <TextInput value={row.exercise} onChange={(e) => updateRow(row.id, 'exercise', e.target.value)} ariaLabel="Exercise" placeholder="Squats, Bench press…" className="w-full" />
                  </td>
                  <td className="py-2 px-1">
                    <TextInput value={row.sets} onChange={(e) => updateRow(row.id, 'sets', e.target.value)} ariaLabel="Sets" placeholder="3" className="w-full text-center" />
                  </td>
                  <td className="py-2 px-1">
                    <TextInput value={row.reps} onChange={(e) => updateRow(row.id, 'reps', e.target.value)} ariaLabel="Reps" placeholder="10" className="w-full text-center" />
                  </td>
                  <td className="py-2 px-1">
                    <TextInput value={row.weight} onChange={(e) => updateRow(row.id, 'weight', e.target.value)} ariaLabel="Weight" placeholder="40 kg" className="w-full text-center" />
                  </td>
                  <td className="py-2 px-1">
                    <TextInput value={row.feeling} onChange={(e) => updateRow(row.id, 'feeling', e.target.value)} ariaLabel="How it felt" placeholder="Strong & steady" className="w-full" />
                  </td>
                  <td className="py-2 text-right">
                    <DeleteBtn onClick={() => removeRow(row.id)} ariaLabel="Delete workout row" />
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
