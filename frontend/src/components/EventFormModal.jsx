import { useState } from 'react'
import { api } from '../api'
import { CATEGORIES, fromLocalInput, toLocalInput } from '../lib/format'
import Modal from './Modal'

/** Create (event omitted) or edit (event given) an event. Seats are changed separately via "Add seats". */
export default function EventFormModal({ event, onClose, onSaved }) {
  const editing = Boolean(event)
  const [form, setForm] = useState({
    code: event?.code ?? '',
    name: event?.name ?? '',
    venue: event?.venue ?? '',
    category: event?.category ?? 'concert',
    starts_at: event ? toLocalInput(event.starts_at) : '',
    ticket_price: event?.ticket_price ?? '',
    seats_available: '',
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const payload = {
        code: form.code, name: form.name, venue: form.venue, category: form.category,
        starts_at: fromLocalInput(form.starts_at), ticket_price: Number(form.ticket_price),
      }
      const saved = editing
        ? await api.updateEvent(event.id, payload)
        : await api.createEvent({ ...payload, seats_available: Number(form.seats_available) })
      onSaved(saved, editing)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <Modal title={editing ? 'Edit event' : 'Add event'} onClose={onClose} wide>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="e-code">Event code</label>
          <input id="e-code" className="field" required value={form.code} onChange={set('code')} placeholder="JAZZ-01" />
        </div>
        <div>
          <label className="label" htmlFor="e-category">Category</label>
          <select id="e-category" className="field capitalize" value={form.category} onChange={set('category')}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="e-name">Name</label>
          <input id="e-name" className="field" required value={form.name} onChange={set('name')} />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="e-venue">Venue</label>
          <input id="e-venue" className="field" required value={form.venue} onChange={set('venue')} />
        </div>
        <div>
          <label className="label" htmlFor="e-start">Date and time</label>
          <input id="e-start" type="datetime-local" className="field" required value={form.starts_at} onChange={set('starts_at')} />
        </div>
        <div>
          <label className="label" htmlFor="e-price">Ticket price (INR)</label>
          <input id="e-price" type="number" min="0" step="0.01" className="field" required value={form.ticket_price} onChange={set('ticket_price')} />
        </div>
        {!editing && (
          <div>
            <label className="label" htmlFor="e-seats">Seats available</label>
            <input id="e-seats" type="number" min="1" step="1" className="field" required value={form.seats_available} onChange={set('seats_available')} />
          </div>
        )}
        {error && <p role="alert" className="rounded-xl bg-coral-soft px-3 py-2 text-sm font-semibold text-coral sm:col-span-2">{error}</p>}
        <div className="flex gap-2 sm:col-span-2">
          <button type="button" className="btn-ghost flex-1" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary flex-1" disabled={busy}>{busy ? 'Saving...' : editing ? 'Save changes' : 'Add event'}</button>
        </div>
      </form>
    </Modal>
  )
}
