import { useState } from 'react'
import { createId, usePlannerStorage } from '../../../hooks/usePlannerStorage'
import { ChecklistBlock, DeleteBtn, PillButton, TextInput, TplCard } from '../shared'

export default function SelfCarePlanTemplate({ slug }) {
  const [data, setData] = usePlannerStorage(`template-${slug}`, {
    body: [],
    mind: [],
    heart: [],
    rest: '',
    coping: '',
    people: [],
  })
  const [personName, setPersonName] = useState('')
  const [personNote, setPersonNote] = useState('')

  const update = (patch, immediate = false) =>
    setData((prev) => ({ ...(prev ?? {}), ...patch }), { immediate })

  const addPerson = (e) => {
    e.preventDefault()
    if (!personName.trim()) return
    update(
      { people: [...(data?.people ?? []), { id: createId(), name: personName.trim(), note: personNote.trim() }] },
      true,
    )
    setPersonName('')
    setPersonNote('')
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-3">
        <ChecklistBlock
          title="Body"
          tone="bg-sage/30"
          items={data?.body ?? []}
          onChange={(body, imm) => update({ body }, imm)}
          placeholder="Walk, stretch, tea…"
        />
        <ChecklistBlock
          title="Mind"
          tone="bg-mist/35"
          items={data?.mind ?? []}
          onChange={(mind, imm) => update({ mind }, imm)}
          placeholder="Read, journal, unplug…"
        />
        <ChecklistBlock
          title="Heart"
          tone="bg-blush/30"
          items={data?.heart ?? []}
          onChange={(heart, imm) => update({ heart }, imm)}
          placeholder="Call a friend, music…"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <TplCard title="Rest" subtitle="What genuinely recharges you" tone="bg-butter/25">
          <textarea
            rows={5}
            value={data?.rest ?? ''}
            onChange={(e) => update({ rest: e.target.value })}
            placeholder="Slow Sunday mornings, afternoon naps, quiet nature walks…"
            className="w-full resize-y rounded-2xl border border-oat/75 bg-paper/90 p-3.5 text-xs leading-relaxed text-ink outline-none focus:border-taupe"
          />
        </TplCard>
        <TplCard title="Stress coping" subtitle="Gentle tools for hard days" tone="bg-lavender/25">
          <textarea
            rows={5}
            value={data?.coping ?? ''}
            onChange={(e) => update({ coping: e.target.value })}
            placeholder="Box breathing, stepping outside, writing down worries…"
            className="w-full resize-y rounded-2xl border border-oat/75 bg-paper/90 p-3.5 text-xs leading-relaxed text-ink outline-none focus:border-taupe"
          />
        </TplCard>
      </div>

      <TplCard title="People to call" subtitle="Safe, supportive people you can reach out to">
        <div className="mb-3 space-y-1.5">
          {(data?.people ?? []).length === 0 ? (
            <p className="rounded-2xl border border-dashed border-oat bg-cream/60 py-4 text-center text-xs italic text-ink-muted">
              No people listed yet
            </p>
          ) : (
            (data?.people ?? []).map((p) => (
              <div key={p.id} className="flex items-center gap-3 rounded-2xl border border-oat/70 bg-cream/65 px-3.5 py-2 text-xs">
                <span className="font-medium text-ink">{p.name}</span>
                {p.note && <span className="text-ink-soft">{p.note}</span>}
                <span className="ml-auto">
                  <DeleteBtn onClick={() => update({ people: data.people.filter((x) => x.id !== p.id) }, true)} ariaLabel="Remove person" />
                </span>
              </div>
            ))
          )}
        </div>
        <form onSubmit={addPerson} className="flex flex-wrap gap-2">
          <TextInput value={personName} onChange={(e) => setPersonName(e.target.value)} ariaLabel="Person name" placeholder="Name" className="min-w-[140px] flex-1" />
          <TextInput value={personNote} onChange={(e) => setPersonNote(e.target.value)} ariaLabel="Phone or note" placeholder="Phone / note" className="min-w-[140px] flex-1" />
          <PillButton type="submit">+ Add person</PillButton>
        </form>
      </TplCard>
    </div>
  )
}
