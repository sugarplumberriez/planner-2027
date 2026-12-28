import { createId, usePlannerStorage } from '../../../hooks/usePlannerStorage'
import { DeleteBtn, PillButton, TextInput, TplCard } from '../shared'

function createContact() {
  return { id: createId(), name: '', phone: '', email: '', notes: '' }
}

function createInitial() {
  return Array.from({ length: 12 }, () => createContact())
}

const TONES = ['bg-paper', 'bg-sage/15', 'bg-blush/15', 'bg-mist/20', 'bg-butter/20', 'bg-lavender/20']

export default function ContactsTemplate({ slug }) {
  const [contacts, setContacts] = usePlannerStorage(`template-${slug}`, createInitial)
  const list = Array.isArray(contacts) ? contacts : createInitial()

  const addContact = () =>
    setContacts((prev) => [...(Array.isArray(prev) ? prev : createInitial()), createContact()], { immediate: true })

  const updateContact = (id, field, value) =>
    setContacts((prev) => prev.map((c) => (c.id === id ? { ...c, [field]: value } : c)))

  const removeContact = (id) =>
    setContacts((prev) => prev.filter((c) => c.id !== id), { immediate: true })

  return (
    <TplCard
      title="Personal contacts"
      subtitle="Starts with 12 cards — add more anytime as your circle grows."
      action={<PillButton onClick={addContact}>+ Add contact</PillButton>}
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((contact, idx) => (
          <div
            key={contact.id}
            data-contact-card
            className={`rounded-3xl border border-oat/80 p-4 shadow-[0_2px_12px_rgba(62,55,49,0.03)] ${TONES[idx % TONES.length]}`}
          >
            <div className="mb-2.5 flex items-center justify-between border-b border-oat/55 pb-2">
              <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-ink-muted">
                Contact {String(idx + 1).padStart(2, '0')}
              </span>
              <DeleteBtn onClick={() => removeContact(contact.id)} ariaLabel={`Delete contact ${idx + 1}`} />
            </div>
            <div className="space-y-2">
              <TextInput
                value={contact.name}
                onChange={(e) => updateContact(contact.id, 'name', e.target.value)}
                ariaLabel={`Contact ${idx + 1} name`}
                placeholder="Name"
                className="w-full bg-paper/90 font-medium"
              />
              <TextInput
                value={contact.phone}
                onChange={(e) => updateContact(contact.id, 'phone', e.target.value)}
                ariaLabel={`Contact ${idx + 1} phone`}
                placeholder="Phone number"
                className="w-full bg-paper/90"
              />
              <TextInput
                value={contact.email}
                onChange={(e) => updateContact(contact.id, 'email', e.target.value)}
                ariaLabel={`Contact ${idx + 1} email`}
                placeholder="Email"
                className="w-full bg-paper/90"
              />
              <textarea
                rows={2}
                value={contact.notes}
                onChange={(e) => updateContact(contact.id, 'notes', e.target.value)}
                aria-label={`Contact ${idx + 1} notes`}
                placeholder="Address, birthday, notes…"
                className="w-full resize-none rounded-xl border border-oat/75 bg-paper/90 px-2.5 py-1.5 text-xs text-ink outline-none placeholder:text-ink-muted/60 focus:border-taupe"
              />
            </div>
          </div>
        ))}
      </div>
    </TplCard>
  )
}
