import { useEffect, useMemo, useState } from 'react'
import { api } from '../api'
import BookModal from '../components/BookModal'
import BookingConfirmed from '../components/BookingConfirmed'
import FilterBar, { EMPTY_FILTERS } from '../components/FilterBar'
import HeroTicket from '../components/HeroTicket'
import { TicketSkeleton } from '../components/Skeleton'
import TicketCard from '../components/TicketCard'
import { useAuth } from '../auth'
import { formatMoney } from '../lib/format'

const toParams = (f) => ({
  ...f,
  date_from: f.date_from ? new Date(`${f.date_from}T00:00:00`).toISOString() : '',
  date_to: f.date_to ? new Date(`${f.date_to}T23:59:59`).toISOString() : '',
})

const SORTS = {
  soonest: { label: 'Soonest first', fn: () => 0 }, // API already returns soonest first
  priceAsc: { label: 'Price: low to high', fn: (a, b) => a.ticket_price - b.ticket_price },
  priceDesc: { label: 'Price: high to low', fn: (a, b) => b.ticket_price - a.ticket_price },
  seats: { label: 'Most seats left', fn: (a, b) => b.seats_available - a.seats_available },
}

function Stat({ value, label }) {
  return (
    <div>
      <p className="font-display text-3xl font-extrabold text-stub">{value}</p>
      <p className="text-sm text-white/70">{label}</p>
    </div>
  )
}

export default function EventsPage() {
  const { user } = useAuth()
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [sort, setSort] = useState('soonest')
  const [events, setEvents] = useState(null)
  const [error, setError] = useState('')
  const [booking, setBooking] = useState(null)
  const [confirmed, setConfirmed] = useState(null)
  const [reload, setReload] = useState(0)

  // Debounced search: wait 300ms after the last keystroke.
  useEffect(() => {
    let cancelled = false
    const timer = setTimeout(() => {
      api.searchEvents(toParams(filters))
        .then((data) => { if (!cancelled) { setEvents(data); setError('') } })
        .catch((e) => { if (!cancelled) setError(e.message) })
    }, 300)
    return () => { cancelled = true; clearTimeout(timer) }
  }, [filters, reload])

  const sorted = useMemo(() => (events ? [...events].sort(SORTS[sort].fn) : null), [events, sort])
  const stats = useMemo(() => {
    if (!events?.length) return null
    return {
      count: events.length,
      seats: events.reduce((n, e) => n + e.seats_available, 0),
      from: Math.min(...events.map((e) => e.ticket_price)),
    }
  }, [events])

  const onBooked = (b) => {
    setBooking(null)
    setConfirmed(b)
    setReload((n) => n + 1)
  }

  const hasFilters = Object.values(filters).some(Boolean)

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-6">
      <section className="relative overflow-hidden rounded-3xl bg-ink px-6 py-10 text-white sm:px-12 sm:py-14">
        <HeroTicket className="pointer-events-none absolute -right-16 top-8 hidden w-[420px] rotate-[7deg] opacity-95 lg:block" />
        <div className="relative max-w-xl">
          <h1 className="text-4xl font-extrabold leading-[1.02] sm:text-6xl">Find your next night out, {user?.name?.split(' ')[0]}.</h1>
          <p className="mt-4 max-w-md text-white/70">Concerts, conferences, matches and plays. Pick one, choose how many tickets, done.</p>
          {stats && (
            <div className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
              <Stat value={stats.count} label={stats.count === 1 ? 'event' : 'events'} />
              <Stat value={stats.seats.toLocaleString('en-IN')} label="seats open" />
              <Stat value={formatMoney(stats.from)} label="cheapest ticket" />
            </div>
          )}
        </div>
      </section>

      <div className="mt-6"><FilterBar filters={filters} onChange={setFilters} /></div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-ink/60" aria-live="polite">{sorted ? `${sorted.length} event${sorted.length === 1 ? '' : 's'}` : ' '}</p>
        <label className="flex items-center gap-2 text-sm font-semibold text-ink/70">
          Sort
          <select className="field !w-auto !py-2" value={sort} onChange={(e) => setSort(e.target.value)}>
            {Object.entries(SORTS).map(([key, s]) => <option key={key} value={key}>{s.label}</option>)}
          </select>
        </label>
      </div>

      <div className="mt-4">
        {error && <p role="alert" className="rounded-xl bg-coral-soft px-4 py-3 font-semibold text-coral">{error}</p>}
        {!error && sorted === null && <div className="grid gap-6 lg:grid-cols-2"><TicketSkeleton /><TicketSkeleton /><TicketSkeleton /><TicketSkeleton /></div>}
        {sorted?.length === 0 && (
          <div className="rounded-3xl border-2 border-dashed border-ink/20 p-10 text-center">
            <p className="font-display text-2xl font-extrabold">{hasFilters ? 'No events match those filters.' : 'No upcoming events yet.'}</p>
            <p className="mt-1 text-ink/60">{hasFilters ? 'Try a different date range or price.' : 'Check back soon.'}</p>
            {hasFilters && <button className="btn-primary mt-5" onClick={() => setFilters(EMPTY_FILTERS)}>Clear filters</button>}
          </div>
        )}
        <div className="grid gap-6 lg:grid-cols-2">
          {sorted?.map((event) => <TicketCard key={event.id} event={event} onBook={setBooking} />)}
        </div>
      </div>

      {booking && <BookModal event={booking} onClose={() => setBooking(null)} onBooked={onBooked} />}
      {confirmed && <BookingConfirmed booking={confirmed} onClose={() => setConfirmed(null)} />}
    </main>
  )
}
