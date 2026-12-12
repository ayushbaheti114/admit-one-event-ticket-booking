import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import BookModal from '../components/BookModal'
import { api } from '../api'

const event = {
  id: 7, name: 'Derby', venue: 'Stadium', starts_at: new Date(Date.now() + 86400000).toISOString(),
  ticket_price: 100, seats_available: 3, total_seats: 50,
}

afterEach(() => vi.restoreAllMocks())

test('ticket count stays between 1 and the seats available, and total updates', async () => {
  render(<BookModal event={event} onClose={() => {}} onBooked={() => {}} />)
  const more = screen.getByRole('button', { name: /more tickets/i })
  const fewer = screen.getByRole('button', { name: /fewer tickets/i })
  expect(fewer).toBeDisabled()
  await userEvent.click(more)
  await userEvent.click(more)
  expect(screen.getByTestId('ticket-count')).toHaveTextContent('3')
  expect(more).toBeDisabled()
  expect(screen.getByTestId('total').textContent).toMatch(/300/)
})

test('confirming books the chosen number of tickets', async () => {
  const spy = vi.spyOn(api, 'book').mockResolvedValue({ id: 1, tickets: 2 })
  const onBooked = vi.fn()
  render(<BookModal event={event} onClose={() => {}} onBooked={onBooked} />)
  await userEvent.click(screen.getByRole('button', { name: /more tickets/i }))
  await userEvent.click(screen.getByRole('button', { name: /confirm booking/i }))
  await waitFor(() => expect(onBooked).toHaveBeenCalled())
  expect(spy).toHaveBeenCalledWith(7, 2)
})

test('shows the server error when booking fails', async () => {
  vi.spyOn(api, 'book').mockRejectedValue(new Error('Only 1 seat(s) left.'))
  render(<BookModal event={event} onClose={() => {}} onBooked={() => {}} />)
  await userEvent.click(screen.getByRole('button', { name: /confirm booking/i }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Only 1 seat(s) left.')
})
