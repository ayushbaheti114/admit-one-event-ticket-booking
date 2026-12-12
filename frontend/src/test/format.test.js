import { formatMoney, fromLocalInput, isLowOnSeats, seatsLabel, toLocalInput } from '../lib/format'

test('formatMoney shows Free for zero', () => {
  expect(formatMoney(0)).toBe('Free')
  expect(formatMoney(799)).toMatch(/799/)
})

test('datetime-local round trip keeps the same instant (to the minute)', () => {
  const iso = '2030-05-04T10:30:00.000Z'
  expect(fromLocalInput(toLocalInput(iso))).toBe(iso)
})

test('seat labels', () => {
  expect(seatsLabel({ is_sold_out: true })).toBe('Sold out')
  expect(seatsLabel({ is_sold_out: false, seats_available: 3, total_seats: 9 })).toBe('3 of 9 left')
  expect(isLowOnSeats({ is_sold_out: false, seats_available: 5, total_seats: 100 })).toBe(true)
  expect(isLowOnSeats({ is_sold_out: false, seats_available: 50, total_seats: 100 })).toBe(false)
})
