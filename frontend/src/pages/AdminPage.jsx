import { useCallback, useEffect, useMemo, useState } from 'react'
import { api } from '../api'
import AddSeatsModal from '../components/AddSeatsModal'
import ConfirmModal from '../components/ConfirmModal'
import EventFormModal from '../components/EventFormModal'
import { useToast } from '../toast'
import { formatDateTime, formatMoney } from '../lib/format'

export default function AdminPage() {
  const toast = useToast()
  const [events, setEvents] = useState(null)
  const [error, setError] = useState('')
  const [dialog, setDialog] = useState(null) // { type: 'form'|'seats'|'delete', event? }

  // Admins see past events too, so they can manage everything.
  const load = useCallback(() => {
    api.searchEvents({ include_past: true }).then((d) => setEvents([...d].reverse())).catch((e) => setError(e.message))
  }, [])
  useEffect(load, [load])
  const close = () => setDialog(null)

  const stats = useMemo(() => {
    const list = events ?? []
    const upcoming = list.filter((e) => !e.has_started)
    const total = upcoming.reduce((n, e) => n + e.total_seats, 0)
    const sold = upcoming.reduce((n, e) => n + (e.total_seats - e.seats_available), 0)
    return [
      { label: 'Events', value: list.length },
      { label: 'Upcoming', value: upcoming.length },
      { label: 'Seats booked', value: sold.toLocaleString('en-IN') },
      { label: 'Occupancy', value: total ? `${Math.round((sold / total) * 100)}%` : '0%' },
    ]
  }, [events])

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl font-extrabold">Manage events</h1>
        <button className="btn-primary" onClick={() => setDialog({ type: 'form' })}>Add event</button>
      </div>
      {error && <p role="alert" className="mb-4 rounded-xl bg-coral-soft px-4 py-3 font-semibold text-coral">{error}</p>}
      {events === null && !error && <p className="text-ink/60">Loading events...</p>}
      {events && (
        <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl bg-white p-5 shadow-ticket">
              <p className="font-display text-3xl font-extrabold text-ultra">{s.value}</p>
              <p className="text-sm text-ink/60">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl bg-white shadow-ticket">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-ink/10 text-ink/60">
            <tr>{['Code', 'Event', 'When', 'Price', 'Seats left', ''].map((h) => <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>)}</tr>
          </thead>
          <tbody>
            {events?.map((e) => (
              <tr key={e.id} className="border-b border-ink/5 last:border-0">
                <td className="px-4 py-3 font-semibold">{e.code}</td>
                <td className="px-4 py-3"><p className="font-semibold">{e.name}</p><p className="text-ink/55">{e.venue}</p></td>
                <td className="px-4 py-3">{formatDateTime(e.starts_at)}{e.has_started && <span className="ml-2 rounded-full bg-ink/10 px-2 py-0.5 text-xs font-semibold">Past</span>}</td>
                <td className="px-4 py-3">{formatMoney(e.ticket_price)}</td>
                <td className="px-4 py-3">{e.seats_available} / {e.total_seats}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1.5">
                    <button className="btn-ghost !px-3 !py-1.5" onClick={() => setDialog({ type: 'seats', event: e })}>Add seats</button>
                    <button className="btn-ghost !px-3 !py-1.5" onClick={() => setDialog({ type: 'form', event: e })}>Edit</button>
                    <button className="btn-ghost !px-3 !py-1.5 !text-coral" onClick={() => setDialog({ type: 'delete', event: e })}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {dialog?.type === 'form' && (
        <EventFormModal event={dialog.event} onClose={close}
          onSaved={(_, editing) => { close(); load(); toast(editing ? 'Event saved.' : 'Event added.') }} />
      )}
      {dialog?.type === 'seats' && (
        <AddSeatsModal event={dialog.event} onClose={close} onSaved={() => { close(); load(); toast('Seats added.') }} />
      )}
      {dialog?.type === 'delete' && (
        <ConfirmModal title="Delete this event?" message={`${dialog.event.name} will be removed for everyone. Events with confirmed bookings can't be deleted.`}
          confirmLabel="Delete event" onClose={close} action={() => api.deleteEvent(dialog.event.id)}
          onDone={() => { close(); load(); toast('Event deleted.') }} />
      )}
    </main>
  )
}
