import { CategoryArt, CategoryIcon, themeOf } from '../lib/categories'
import { formatDateTime, formatMoney, isLowOnSeats, seatsLabel, stubParts } from '../lib/format'

/** An event rendered as a ticket: poster + details on the left, tear-off date stub on the right. */
export default function TicketCard({ event, onBook }) {
  const stub = stubParts(event.starts_at)
  const unavailable = event.is_sold_out || event.has_started
  const pct = Math.round((event.seats_available / event.total_seats) * 100)
  const low = isLowOnSeats(event)
  const buttonLabel = event.has_started ? 'Started' : event.is_sold_out ? 'Sold out' : 'Book tickets'
  const theme = themeOf(event.category)

  return (
    <article
      className={`group relative flex rounded-2xl bg-white shadow-ticket transition-transform duration-200 hover:-translate-y-0.5 ${unavailable ? 'opacity-90' : ''}`}
      data-testid={`event-${event.code}`}
    >
      {/* perforation notches */}
      <span aria-hidden className="absolute -top-3 right-[100px] h-6 w-6 rounded-full bg-paper" />
      <span aria-hidden className="absolute -bottom-3 right-[100px] h-6 w-6 rounded-full bg-paper" />

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="relative">
          <CategoryArt category={event.category} className="h-20 rounded-tl-2xl" />
          <span className="absolute bottom-2 left-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold capitalize" style={{ color: theme.from }}>
            <CategoryIcon category={event.category} className="h-3.5 w-3.5" />
            {event.category}
          </span>
          {low && !event.has_started && <span className="absolute right-3 top-2 rounded-full bg-coral px-2.5 py-1 text-xs font-bold text-white">Few left</span>}
          {event.is_sold_out && <span className="absolute right-3 top-2 rounded-full bg-ink px-2.5 py-1 text-xs font-bold text-white">Sold out</span>}
        </div>

        <div className="flex flex-1 flex-col p-5 pt-4">
          <h3 className="text-xl font-extrabold leading-tight">{event.name}</h3>
          <p className="mt-1 text-sm text-ink/65">{event.venue}</p>
          <p className="text-sm text-ink/65">{formatDateTime(event.starts_at)}</p>

          <div className="mt-4">
            <div className="h-1.5 overflow-hidden rounded-full bg-ink/10" aria-hidden>
              <div className={`h-full rounded-full ${low || event.is_sold_out ? 'bg-coral' : 'bg-mint'}`} style={{ width: `${pct}%` }} />
            </div>
            <p className={`mt-1.5 text-xs font-semibold ${low || event.is_sold_out ? 'text-coral' : 'text-ink/55'}`}>{seatsLabel(event)}</p>
          </div>

          <div className="mt-auto flex items-center justify-between gap-3 pt-4">
            <p className="font-display text-2xl font-extrabold">{formatMoney(event.ticket_price)}</p>
            <button className="btn-primary" disabled={unavailable} onClick={() => onBook(event)}>{buttonLabel}</button>
          </div>
        </div>
      </div>

      <div className="flex w-28 shrink-0 flex-col items-center justify-center rounded-r-2xl border-l-2 border-dashed border-ink/20 bg-ultra px-2 text-center text-white">
        <span className="text-sm font-semibold text-stub">{stub.weekday}</span>
        <span className="font-display text-6xl font-extrabold leading-none">{stub.day}</span>
        <span className="mt-1 text-base font-semibold">{stub.month}</span>
        <span className="mt-4 rounded-full bg-white/15 px-2.5 py-1 text-xs font-semibold">{stub.time}</span>
      </div>
    </article>
  )
}
