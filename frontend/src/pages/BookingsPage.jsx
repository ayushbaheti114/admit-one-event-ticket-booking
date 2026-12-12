import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import Barcode from '../components/Barcode'
import ConfirmModal from '../components/ConfirmModal'
import { useToast } from '../toast'
import { themeOf } from '../lib/categories'
import { formatBookedAt, formatDateTime, formatMoney } from '../lib/format'

export const bookingGroup = (b) => (b.status === 'cancelled' ? 'cancelled' : b.event.has_started ? 'past' : 'upcoming')

const TABS = [
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'past', label: 'Past' },
  { key: 'cancelled', label: 'Cancelled' },
]

export function StatusBadge({ booking }) {
  const group = bookingGroup(booking)
  const [label, cls] = {
    cancelled: ['Cancelled', 'bg-coral-soft text-coral'],
    past: ['Attended', 'bg-ink/10 text-ink/70'],
    upcoming: ['Confirmed', 'bg-mint-soft text-mint'],
  }[group]
  return <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${cls}`}>{label}</span>
}

export default function BookingsPage() {
  const toast = useToast()
  const [bookings, setBookings] = useState(null)
  const [error, setError] = useState('')
  const [cancelling, setCancelling] = useState(null)
  const [tab, setTab] = useState('upcoming')

  const load = useCallback(() => {
    api.myBookings().then(setBookings).catch((e) => setError(e.message))
  }, [])
  useEffect(load, [load])

  const grouped = useMemo(() => {
    const g = { upcoming: [], past: [], cancelled: [] }
    bookings?.forEach((b) => g[bookingGroup(b)].push(b))
    return g
  }, [bookings])
  const visible = grouped[tab]

  return (
    <main className="mx-auto max-w-4xl px-4 pb-16 pt-10">
      <h1 className="mb-6 text-4xl font-extrabold">My bookings</h1>
      {error && <p role="alert" className="rounded-xl bg-coral-soft px-4 py-3 font-semibold text-coral">{error}</p>}
      {bookings === null && !error && <div className="h-32 animate-pulse rounded-2xl bg-ink/10" />}

      {bookings?.length === 0 && (
        <div className="rounded-3xl border-2 border-dashed border-ink/20 p-10 text-center">
          <p className="font-display text-2xl font-extrabold">No bookings yet.</p>
          <p className="mt-1 text-ink/60">Your tickets will show up here.</p>
          <Link to="/" className="btn-primary mt-5">Browse events</Link>
        </div>
      )}

      {bookings?.length > 0 && (
        <>
          <div className="mb-5 flex gap-2" role="tablist" aria-label="Booking status">
            {TABS.map((t) => (
              <button key={t.key} role="tab" aria-selected={tab === t.key} onClick={() => setTab(t.key)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${tab === t.key ? 'bg-ink text-white' : 'bg-white text-ink/70 ring-1 ring-ink/10 hover:bg-ultra-soft'}`}>
                {t.label} <span className="ml-1 opacity-60">{grouped[t.key].length}</span>
              </button>
            ))}
          </div>
          {visible.length === 0 && <p className="rounded-2xl bg-white p-6 text-center text-ink/60">Nothing here.</p>}
        </>
      )}

      <ul className="space-y-4">
        {visible?.map((b) => (
          <li key={b.id} className={`flex overflow-hidden rounded-2xl bg-white shadow-ticket ${b.status === 'cancelled' ? 'opacity-70' : ''}`}>
            <div className="w-2 shrink-0" style={{ background: `linear-gradient(${themeOf(b.event.category).from}, ${themeOf(b.event.category).to})` }} aria-hidden />
            <div className="min-w-0 flex-1 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="mb-1 flex items-center gap-2"><StatusBadge booking={b} /><span className="text-xs text-ink/45">Booking #{b.id}</span></div>
                  <h2 className="text-xl font-extrabold">{b.event.name}</h2>
                  <p className="text-sm text-ink/65">{b.event.venue} - {formatDateTime(b.event.starts_at)}</p>
                </div>
                <div className="text-right">
                  <p className="font-display text-2xl font-extrabold">{formatMoney(b.total_price)}</p>
                  <p className="text-sm text-ink/60">{b.tickets} x {formatMoney(b.ticket_price)}</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-ink/20 pt-4">
                <p className="text-xs text-ink/55">Booked {formatBookedAt(b.booked_at)}{b.cancelled_at && ` - cancelled ${formatBookedAt(b.cancelled_at)}`}</p>
                {b.can_cancel && <button className="btn-ghost !text-coral" onClick={() => setCancelling(b)}>Cancel booking</button>}
              </div>
            </div>
            <div className="hidden w-28 shrink-0 flex-col items-center justify-center gap-2 border-l-2 border-dashed border-ink/20 bg-paper/60 p-3 sm:flex">
              <Barcode seed={b.id} className="h-14 w-full text-ink" />
              <span className="text-[11px] text-ink/45">#{String(b.id).padStart(6, '0')}</span>
            </div>
          </li>
        ))}
      </ul>

      {cancelling && (
        <ConfirmModal
          title="Cancel this booking?"
          message={`${cancelling.tickets} ticket${cancelling.tickets > 1 ? 's' : ''} for ${cancelling.event.name} will be released. This can't be undone.`}
          confirmLabel="Cancel booking"
          onClose={() => setCancelling(null)}
          action={() => api.cancelBooking(cancelling.id)}
          onDone={() => { setCancelling(null); load(); toast('Booking cancelled. Your seats were released.') }}
        />
      )}
    </main>
  )
}
