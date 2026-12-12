/** Display helpers. Kept pure so they are trivial to test. */
const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 })

export const formatMoney = (value) => (value === 0 ? 'Free' : money.format(value))

export const formatDateTime = (iso) =>
  new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date(iso))

export const formatBookedAt = (iso) =>
  new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(iso))

export const stubParts = (iso) => {
  const d = new Date(iso)
  return {
    day: d.getDate(),
    month: new Intl.DateTimeFormat('en-IN', { month: 'short' }).format(d),
    weekday: new Intl.DateTimeFormat('en-IN', { weekday: 'short' }).format(d),
    time: new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' }).format(d),
  }
}

/** ISO string -> value for <input type="datetime-local"> (local time). */
export const toLocalInput = (iso) => {
  const d = new Date(iso)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** datetime-local value -> UTC ISO string. */
export const fromLocalInput = (value) => new Date(value).toISOString()

export const seatsLabel = (event) =>
  event.is_sold_out ? 'Sold out' : `${event.seats_available} of ${event.total_seats} left`

export const isLowOnSeats = (event) =>
  !event.is_sold_out && event.seats_available / event.total_seats <= 0.15

export const CATEGORIES = ['concert', 'conference', 'sports', 'theatre', 'comedy', 'festival', 'workshop', 'other']
