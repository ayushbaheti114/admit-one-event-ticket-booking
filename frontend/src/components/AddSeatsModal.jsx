import { useState } from 'react'
import { api } from '../api'
import Modal from './Modal'

export default function AddSeatsModal({ event, onClose, onSaved }) {
  const [seats, setSeats] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      onSaved(await api.addSeats(event.id, Number(seats)))
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <Modal title="Add seats" onClose={onClose}>
      <p className="mb-4 text-sm text-ink/70">{event.name} has {event.seats_available} of {event.total_seats} seats left.</p>
      <form onSubmit={submit}>
        <label className="label" htmlFor="add-seats">Seats to add</label>
        <input id="add-seats" type="number" min="1" step="1" required autoFocus className="field mb-4" value={seats} onChange={(e) => setSeats(e.target.value)} />
        {error && <p role="alert" className="mb-3 rounded-xl bg-coral-soft px-3 py-2 text-sm font-semibold text-coral">{error}</p>}
        <div className="flex gap-2">
          <button type="button" className="btn-ghost flex-1" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary flex-1" disabled={busy}>{busy ? 'Adding...' : 'Add seats'}</button>
        </div>
      </form>
    </Modal>
  )
}
