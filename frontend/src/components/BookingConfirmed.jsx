import { Link } from 'react-router-dom'
import { formatDateTime, formatMoney } from '../lib/format'
import { CategoryArt } from '../lib/categories'
import Barcode from './Barcode'
import Modal from './Modal'

/** Shown right after a successful booking: a ticket the user can look at. */
export default function BookingConfirmed({ booking, onClose }) {
  const { event } = booking
  return (
    <Modal title="You're in!" onClose={onClose}>
      <p className="-mt-2 mb-4 text-sm text-ink/65">Your booking is confirmed. See you there.</p>
      <div className="overflow-hidden rounded-2xl ring-1 ring-ink/10">
        <CategoryArt category={event.category} className="h-16" />
        <div className="p-4">
          <p className="font-display text-xl font-extrabold leading-tight">{event.name}</p>
          <p className="text-sm text-ink/65">{event.venue}</p>
          <p className="text-sm text-ink/65">{formatDateTime(event.starts_at)}</p>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-sm font-semibold">{booking.tickets} ticket{booking.tickets > 1 ? 's' : ''}</span>
            <span className="font-display text-xl font-extrabold">{formatMoney(booking.total_price)}</span>
          </div>
        </div>
        <div className="border-t-2 border-dashed border-ink/20 bg-paper/60 p-4">
          <Barcode seed={booking.id} className="h-12 w-full text-ink" />
          <p className="mt-2 text-center text-xs tracking-widest text-ink/50">BOOKING #{String(booking.id).padStart(6, '0')}</p>
        </div>
      </div>
      <div className="mt-5 flex gap-2">
        <button className="btn-ghost flex-1" onClick={onClose}>Keep browsing</button>
        <Link to="/bookings" className="btn-primary flex-1" onClick={onClose}>My bookings</Link>
      </div>
    </Modal>
  )
}
