import { render, screen } from '@testing-library/react'
import Barcode, { barWidths } from '../components/Barcode'
import { themeOf } from '../lib/categories'
import { bookingGroup } from '../pages/BookingsPage'

test('barcode is deterministic per seed and differs between seeds', () => {
  expect(barWidths(5)).toEqual(barWidths(5))
  expect(barWidths(5)).not.toEqual(barWidths(6))
  render(<Barcode seed={5} />)
  expect(screen.getByTestId('barcode')).toBeInTheDocument()
})

test('unknown categories fall back to the neutral theme', () => {
  expect(themeOf('mystery')).toEqual(themeOf('other'))
})

test('bookings are grouped into upcoming / past / cancelled', () => {
  expect(bookingGroup({ status: 'cancelled', event: { has_started: false } })).toBe('cancelled')
  expect(bookingGroup({ status: 'confirmed', event: { has_started: true } })).toBe('past')
  expect(bookingGroup({ status: 'confirmed', event: { has_started: false } })).toBe('upcoming')
})
