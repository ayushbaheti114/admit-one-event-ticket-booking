import { useState } from 'react'
import { api } from '../api'
import { formatDateTime, formatMoney } from '../lib/format'
import Modal from './Modal'

/** Lets the user choose a ticket count (1..seats available) and confirms the booking. */
export default function BookModal({ event, onClose, onBooked }) {
  const max = event.seats_available
  const [tickets, setTickets] = useState(1)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const clamp = (n) => Math.min(max, Math.max(1, n))

  const confirm = async () => {
    setBusy(true)
    setError('')
    try {
      const booking = await api.book(event.id, tickets)
      onBooked(booking)
    } catch (e) {
      setError(e.message)
      setBusy(false)
    }
  }

  return (
    <Modal title="Book tickets" onClose={onClose}>
      <p className="font-semibold">{event.name}</p>
      <p className="text-sm text-ink/65">{event.venue} - {formatDateTime(event.starts_at)}</p>

      <div className="my-6 flex items-center justify-between rounded-2xl bg-paper p-4">
        <span className="text-sm font-semibold">Tickets</span>
        <div className="flex items-center gap-3">
          <button className="btn-ghost !h-10 !w-10 !p-0 text-lg" aria-label="Fewer tickets" disabled={tickets <= 1} onClick={() => setTickets(clamp(tickets - 1))}>-</button>
          <span className="w-8 text-center font-display text-2xl font-extrabold" aria-live="polite" data-testid="ticket-count">{tickets}</span>
          <button className="btn-ghost !h-10 !w-10 !p-0 text-lg" aria-label="More tickets" disabled={tickets >= max} onClick={() => setTickets(clamp(tickets + 1))}>+</button>
        </div>
      </div>
      <p className="-mt-3 mb-4 text-xs text-ink/55">{max} seat{max === 1 ? '' : 's'} available</p>

      <div className="mb-4 flex items-baseline justify-between">
        <span className="text-sm text-ink/65">{tickets} x {formatMoney(event.ticket_price)}</span>
        <span className="font-display text-2xl font-extrabold" data-testid="total">{formatMoney(Math.round(event.ticket_price * tickets * 100) / 100)}</span>
      </div>

      {error && <p role="alert" className="mb-3 rounded-xl bg-coral-soft px-3 py-2 text-sm font-semibold text-coral">{error}</p>}
      <div className="flex gap-2">
        <button className="btn-ghost flex-1" onClick={onClose}>Not now</button>
        <button className="btn-primary flex-1" disabled={busy} onClick={confirm}>{busy ? 'Booking...' : 'Confirm booking'}</button>
      </div>
    </Modal>
  )
}
