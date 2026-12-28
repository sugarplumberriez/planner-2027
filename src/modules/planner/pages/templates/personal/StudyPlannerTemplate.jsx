import { createId, usePlannerStorage } from '../../../hooks/usePlannerStorage'
import { DeleteBtn, PillButton, TextInput, TplCard } from '../shared'

export default function StudyPlannerTemplate({ slug }) {
  const [rows, setRows] = usePlannerStorage(`template-${slug}`, [])
  const list = Array.isArray(rows) ? rows : []

  const addRow = () => {
    setRows(
      (prev) => [
        ...(Array.isArray(prev) ? prev : []),
        { id: createId(), subject: '', examDate: '', topic: '', resources: '', studyOn: '', reviewOn: '', confidence: '3' },
      ],
      { immediate: true },
    )
  }

  const updateRow = (id, field, value, immediate = false) =>
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)), { immediate })

  const removeRow = (id) => setRows((prev) => prev.filter((r) => r.id !== id), { immediate: true })

  return (
    <TplCard
      title="Study planner"
      subtitle="Plan exams, topics, resources, study dates, review dates, and confidence level (1–5)."
      action={<PillButton onClick={addRow}>+ Add topic</PillButton>}
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left text-xs">
          <thead>
            <tr className="border-b border-oat/70 text-[10px] font-medium uppercase tracking-[0.12em] text-ink-muted">
              <th className="w-32 pb-2 pr-1">Subject</th>
              <th className="w-32 pb-2 px-1">Exam date</th>
              <th className="pb-2 px-1">Topic</th>
              <th className="w-36 pb-2 px-1">Resources</th>
              <th className="w-32 pb-2 px-1">Study on</th>
              <th className="w-32 pb-2 px-1">Review on</th>
              <th className="w-24 pb-2 px-1">Confidence</th>
              <th className="w-7 pb-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-oat/45">
            {list.length === 0 ? (
              <tr><td colSpan={8} className="py-8 text-center italic text-ink-muted">No study topics yet</td></tr>
            ) : (
              list.map((row) => (
                <tr key={row.id}>
                  <td className="py-2 pr-1"><TextInput value={row.subject} onChange={(e) => updateRow(row.id, 'subject', e.target.value)} ariaLabel="Subject" placeholder="Subject" className="w-full" /></td>
                  <td className="py-2 px-1"><input type="date" value={row.examDate} onChange={(e) => updateRow(row.id, 'examDate', e.target.value, true)} aria-label="Exam date" className="w-full rounded-xl border border-oat/75 bg-cream/65 px-2 py-1.5 text-xs outline-none focus:border-taupe" /></td>
                  <td className="py-2 px-1"><TextInput value={row.topic} onChange={(e) => updateRow(row.id, 'topic', e.target.value)} ariaLabel="Topic" placeholder="Chapter / concept" className="w-full" /></td>
                  <td className="py-2 px-1"><TextInput value={row.resources} onChange={(e) => updateRow(row.id, 'resources', e.target.value)} ariaLabel="Resources" placeholder="Book, slides…" className="w-full" /></td>
                  <td className="py-2 px-1"><input type="date" value={row.studyOn} onChange={(e) => updateRow(row.id, 'studyOn', e.target.value, true)} aria-label="Study on" className="w-full rounded-xl border border-oat/75 bg-cream/65 px-2 py-1.5 text-xs outline-none focus:border-taupe" /></td>
                  <td className="py-2 px-1"><input type="date" value={row.reviewOn} onChange={(e) => updateRow(row.id, 'reviewOn', e.target.value, true)} aria-label="Review on" className="w-full rounded-xl border border-oat/75 bg-cream/65 px-2 py-1.5 text-xs outline-none focus:border-taupe" /></td>
                  <td className="py-2 px-1">
                    <select
                      value={row.confidence}
                      onChange={(e) => updateRow(row.id, 'confidence', e.target.value, true)}
                      aria-label="Confidence"
                      className="w-full rounded-xl border border-oat/75 bg-cream/65 px-2 py-1.5 text-xs text-ink outline-none focus:border-taupe"
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={String(n)}>{n} / 5</option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2 text-right"><DeleteBtn onClick={() => removeRow(row.id)} ariaLabel="Delete topic" /></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </TplCard>
  )
}
