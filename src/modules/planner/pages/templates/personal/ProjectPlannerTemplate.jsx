import { createId, usePlannerStorage } from '../../../hooks/usePlannerStorage'
import { DeleteBtn, PillButton, TextInput, TplCard } from '../shared'

function createProject() {
  return {
    id: createId(),
    name: '',
    startDate: '',
    dueDate: '',
    why: '',
    tasks: [],
    notes: '',
  }
}

export default function ProjectPlannerTemplate({ slug }) {
  const [projects, setProjects] = usePlannerStorage(`template-${slug}`, () => [createProject()])
  const list = Array.isArray(projects) ? projects : []

  const addProject = () => setProjects((prev) => [...(Array.isArray(prev) ? prev : []), createProject()], { immediate: true })
  const updateProject = (id, patch, immediate = false) =>
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)), { immediate })
  const removeProject = (id) => setProjects((prev) => prev.filter((p) => p.id !== id), { immediate: true })

  const addTask = (projectId) => {
    setProjects(
      (prev) =>
        prev.map((p) =>
          p.id === projectId
            ? { ...p, tasks: [...(p.tasks ?? []), { id: createId(), task: '', status: 'todo', deadline: '' }] }
            : p,
        ),
      { immediate: true },
    )
  }

  const updateTask = (projectId, taskId, field, value, immediate = false) => {
    setProjects(
      (prev) =>
        prev.map((p) =>
          p.id === projectId
            ? { ...p, tasks: (p.tasks ?? []).map((t) => (t.id === taskId ? { ...t, [field]: value } : t)) }
            : p,
        ),
      { immediate },
    )
  }

  const removeTask = (projectId, taskId) => {
    setProjects(
      (prev) =>
        prev.map((p) =>
          p.id === projectId ? { ...p, tasks: (p.tasks ?? []).filter((t) => t.id !== taskId) } : p,
        ),
      { immediate: true },
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-xs text-ink-soft">Break larger projects down into clear outcomes, tasks, and deadlines.</p>
        <PillButton onClick={addProject}>+ New project</PillButton>
      </div>

      {list.length === 0 ? (
        <TplCard><p className="py-6 text-center text-xs italic text-ink-muted">No projects yet.</p></TplCard>
      ) : (
        list.map((proj, idx) => (
          <TplCard
            key={proj.id}
            title={`Project ${idx + 1}${proj.name ? ` · ${proj.name}` : ''}`}
            tone={idx % 2 === 0 ? 'bg-paper' : 'bg-sage/15'}
            action={<DeleteBtn onClick={() => removeProject(proj.id)} ariaLabel="Delete project" />}
          >
            <div className="grid gap-3 sm:grid-cols-[1.5fr_1fr_1fr]">
              <label className="block space-y-1">
                <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">Project name</span>
                <TextInput value={proj.name} onChange={(e) => updateProject(proj.id, { name: e.target.value })} ariaLabel="Project name" placeholder="Project name…" className="w-full font-serif text-lg" />
              </label>
              <label className="block space-y-1">
                <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">Start date</span>
                <input type="date" value={proj.startDate} onChange={(e) => updateProject(proj.id, { startDate: e.target.value }, true)} aria-label="Start date" className="w-full rounded-xl border border-oat/75 bg-cream/65 px-2.5 py-1.5 text-xs text-ink outline-none focus:border-taupe" />
              </label>
              <label className="block space-y-1">
                <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">Due date</span>
                <input type="date" value={proj.dueDate} onChange={(e) => updateProject(proj.id, { dueDate: e.target.value }, true)} aria-label="Due date" className="w-full rounded-xl border border-oat/75 bg-cream/65 px-2.5 py-1.5 text-xs text-ink outline-none focus:border-taupe" />
              </label>
            </div>

            <label className="mt-4 block space-y-1">
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">Why & desired outcome</span>
              <textarea
                rows={2}
                value={proj.why}
                onChange={(e) => updateProject(proj.id, { why: e.target.value })}
                placeholder="Why does this matter and what does done look like?"
                className="w-full resize-y rounded-2xl border border-oat/75 bg-cream/65 p-3 text-xs text-ink outline-none focus:border-taupe focus:bg-paper"
              />
            </label>

            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">Tasks</span>
                <PillButton onClick={() => addTask(proj.id)} tone="bg-butter/80 hover:bg-butter">+ Add task</PillButton>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[460px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-oat/70 text-[10px] font-medium uppercase tracking-[0.12em] text-ink-muted">
                      <th className="pb-1.5 pr-2">Task</th>
                      <th className="w-32 pb-1.5 px-1">Status</th>
                      <th className="w-36 pb-1.5 px-1">Deadline</th>
                      <th className="w-8 pb-1.5" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-oat/45">
                    {(proj.tasks ?? []).length === 0 ? (
                      <tr><td colSpan={4} className="py-4 text-center italic text-ink-muted">No tasks yet</td></tr>
                    ) : (
                      (proj.tasks ?? []).map((t) => (
                        <tr key={t.id}>
                          <td className="py-1.5 pr-2">
                            <TextInput value={t.task} onChange={(e) => updateTask(proj.id, t.id, 'task', e.target.value)} ariaLabel="Task" placeholder="Task description…" className="w-full" />
                          </td>
                          <td className="py-1.5 px-1">
                            <select
                              value={t.status}
                              onChange={(e) => updateTask(proj.id, t.id, 'status', e.target.value, true)}
                              aria-label="Task status"
                              className="w-full rounded-xl border border-oat/75 bg-cream/65 px-2 py-1.5 text-xs text-ink outline-none focus:border-taupe"
                            >
                              <option value="todo">To do</option>
                              <option value="in-progress">In progress</option>
                              <option value="done">Done</option>
                            </select>
                          </td>
                          <td className="py-1.5 px-1">
                            <input type="date" value={t.deadline} onChange={(e) => updateTask(proj.id, t.id, 'deadline', e.target.value, true)} aria-label="Task deadline" className="w-full rounded-xl border border-oat/75 bg-cream/65 px-2 py-1.5 text-xs text-ink outline-none focus:border-taupe" />
                          </td>
                          <td className="py-1.5 text-right">
                            <DeleteBtn onClick={() => removeTask(proj.id, t.id)} ariaLabel="Delete task" />
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <label className="mt-4 block space-y-1">
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">Notes</span>
              <textarea
                rows={3}
                value={proj.notes}
                onChange={(e) => updateProject(proj.id, { notes: e.target.value })}
                placeholder="Additional notes, links, or ideas…"
                className="w-full resize-y rounded-2xl border border-oat/75 bg-cream/65 p-3 text-xs text-ink outline-none focus:border-taupe focus:bg-paper"
              />
            </label>
          </TplCard>
        ))
      )}
    </div>
  )
}
