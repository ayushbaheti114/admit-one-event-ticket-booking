import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import TicketCard from '../components/TicketCard'

const base = {
  id: 1, code: 'JAZZ-01', name: 'Sunset Jazz', venue: 'Blue Room', category: 'concert',
  starts_at: new Date(Date.now() + 86400000).toISOString(), ticket_price: 500,
  seats_available: 10, total_seats: 100, has_started: false, is_sold_out: false,
}

test('book button is enabled and fires onBook', async () => {
  const onBook = vi.fn()
  render(<TicketCard event={base} onBook={onBook} />)
  await userEvent.click(screen.getByRole('button', { name: /book tickets/i }))
  expect(onBook).toHaveBeenCalledWith(base)
})

test('book button is disabled when sold out', () => {
  render(<TicketCard event={{ ...base, seats_available: 0, is_sold_out: true }} onBook={() => {}} />)
  expect(screen.getByRole('button', { name: /sold out/i })).toBeDisabled()
})

test('book button is disabled when the event has started', () => {
  render(<TicketCard event={{ ...base, has_started: true }} onBook={() => {}} />)
  expect(screen.getByRole('button', { name: /started/i })).toBeDisabled()
})

test('shows remaining seats', () => {
  render(<TicketCard event={base} onBook={() => {}} />)
  expect(screen.getByText('10 of 100 left')).toBeInTheDocument()
})
