import { useState } from 'react'
import { createId, usePlannerStorage } from '../../../hooks/usePlannerStorage'
import { ChecklistBlock, DeleteBtn, NumberInput, PillButton, TextInput, TplCard } from '../shared'

function createTrip() {
  return {
    id: createId(),
    destination: '',
    startDate: '',
    endDate: '',
    budget: '',
    flights: '',
    accommodation: '',
    places: [],
    food: [],
    bookings: [],
    contacts: [],
  }
}

function TripCard({ trip, index, onUpdate, onRemove }) {
  const [contactName, setContactName] = useState('')
  const [contactPhone, setContactPhone] = useState('')

  const addContact = (e) => {
    e.preventDefault()
    if (!contactName.trim()) return
    onUpdate({
      contacts: [...(trip.contacts ?? []), { id: createId(), name: contactName.trim(), phone: contactPhone.trim() }],
    }, true)
    setContactName('')
    setContactPhone('')
  }

  return (
    <TplCard
      title={`Trip ${index + 1}${trip.destination ? ` · ${trip.destination}` : ''}`}
      tone={index % 2 === 0 ? 'bg-paper' : 'bg-mist/25'}
      action={<DeleteBtn onClick={onRemove} ariaLabel="Delete trip" />}
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block space-y-1">
          <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">Destination</span>
          <TextInput
            value={trip.destination}
            onChange={(e) => onUpdate({ destination: e.target.value })}
            ariaLabel="Destination"
            placeholder="e.g. Kyoto, Japan"
            className="w-full"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">Start date</span>
          <input
            type="date"
            value={trip.startDate}
            onChange={(e) => onUpdate({ startDate: e.target.value }, true)}
            aria-label="Start date"
            className="w-full rounded-xl border border-oat/75 bg-cream/65 px-2.5 py-1.5 text-xs text-ink outline-none focus:border-taupe focus:bg-paper"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">End date</span>
          <input
            type="date"
            value={trip.endDate}
            onChange={(e) => onUpdate({ endDate: e.target.value }, true)}
            aria-label="End date"
            className="w-full rounded-xl border border-oat/75 bg-cream/65 px-2.5 py-1.5 text-xs text-ink outline-none focus:border-taupe focus:bg-paper"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">Budget</span>
          <NumberInput
            value={trip.budget}
            onChange={(e) => onUpdate({ budget: e.target.value })}
            ariaLabel="Trip budget"
            className="w-full"
          />
        </label>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <label className="block space-y-1">
          <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">Flights</span>
          <textarea
            rows={3}
            value={trip.flights}
            onChange={(e) => onUpdate({ flights: e.target.value })}
            placeholder="Airline, flight numbers, departure times…"
            className="w-full resize-y rounded-2xl border border-oat/75 bg-cream/65 p-3 text-xs text-ink outline-none focus:border-taupe focus:bg-paper"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">Accommodation</span>
          <textarea
            rows={3}
            value={trip.accommodation}
            onChange={(e) => onUpdate({ accommodation: e.target.value })}
            placeholder="Hotel / Airbnb name, address, check-in…"
            className="w-full resize-y rounded-2xl border border-oat/75 bg-cream/65 p-3 text-xs text-ink outline-none focus:border-taupe focus:bg-paper"
          />
        </label>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <ChecklistBlock
          title="Places to visit"
          tone="bg-sage/25"
          items={trip.places ?? []}
          onChange={(places, immediate) => onUpdate({ places }, immediate)}
          placeholder="Add place…"
        />
        <ChecklistBlock
          title="Food to try"
          tone="bg-butter/25"
          items={trip.food ?? []}
          onChange={(food, immediate) => onUpdate({ food }, immediate)}
          placeholder="Add dish or café…"
        />
        <ChecklistBlock
          title="Things to book"
          tone="bg-blush/25"
          items={trip.bookings ?? []}
          onChange={(bookings, immediate) => onUpdate({ bookings }, immediate)}
          placeholder="Tickets, tours…"
        />
      </div>

      {/* Contacts */}
      <div className="mt-4 rounded-2xl border border-oat/70 bg-cream/55 p-4">
        <h3 className="mb-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted">
          Important contacts
        </h3>
        <div className="space-y-1.5">
          {(trip.contacts ?? []).map((c) => (
            <div key={c.id} className="flex items-center gap-2 rounded-xl border border-oat/70 bg-paper px-3 py-1.5 text-xs">
              <span className="font-medium text-ink">{c.name}</span>
              <span className="text-ink-soft">{c.phone}</span>
              <span className="ml-auto">
                <DeleteBtn
                  onClick={() => onUpdate({ contacts: trip.contacts.filter((x) => x.id !== c.id) }, true)}
                  ariaLabel="Remove contact"
                />
              </span>
            </div>
          ))}
        </div>
        <form onSubmit={addContact} className="mt-2.5 flex flex-wrap gap-2">
          <TextInput
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            ariaLabel="Contact name"
            placeholder="Name (hotel, guide…)"
            className="min-w-[140px] flex-1 bg-paper"
          />
          <TextInput
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            ariaLabel="Contact phone"
            placeholder="Phone number"
            className="min-w-[140px] flex-1 bg-paper"
          />
          <PillButton type="submit">+ Add contact</PillButton>
        </form>
      </div>
    </TplCard>
  )
}

export default function TravelPlannerTemplate({ slug }) {
  const [trips, setTrips] = usePlannerStorage(`template-${slug}`, () => [createTrip()])
  const list = Array.isArray(trips) ? trips : []

  const addTrip = () => setTrips((prev) => [...(Array.isArray(prev) ? prev : []), createTrip()], { immediate: true })
  const updateTrip = (id, patch, immediate = false) =>
    setTrips((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)), { immediate })
  const removeTrip = (id) => setTrips((prev) => prev.filter((t) => t.id !== id), { immediate: true })

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-xs text-ink-soft">Organize trips with flights, stays, checklists, and contacts.</p>
        <PillButton onClick={addTrip}>+ Add trip</PillButton>
      </div>
      {list.length === 0 ? (
        <TplCard><p className="py-6 text-center text-xs italic text-ink-muted">No trips planned yet.</p></TplCard>
      ) : (
        list.map((trip, idx) => (
          <TripCard
            key={trip.id}
            trip={trip}
            index={idx}
            onUpdate={(patch, imm) => updateTrip(trip.id, patch, imm)}
            onRemove={() => removeTrip(trip.id)}
          />
        ))
      )}
    </div>
  )
}
