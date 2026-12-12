import { useState } from 'react'
import { CATEGORIES } from '../lib/format'

export const EMPTY_FILTERS = { name: '', venue: '', category: '', date_from: '', date_to: '', min_price: '', max_price: '' }

/** Search box + category chips + collapsible advanced filters. Fully controlled. */
export default function FilterBar({ filters, onChange }) {
  const [open, setOpen] = useState(false)
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value })
  const advancedCount = ['venue', 'date_from', 'date_to', 'min_price', 'max_price'].filter((k) => filters[k]).length
  const chip = (value, label) => (
    <button
      key={label}
      onClick={() => onChange({ ...filters, category: value })}
      aria-pressed={filters.category === value}
      className={`rounded-full px-3.5 py-1.5 text-sm font-semibold capitalize transition-colors ${filters.category === value ? 'bg-ink text-white' : 'bg-white text-ink/70 ring-1 ring-ink/10 hover:bg-ultra-soft'}`}
    >
      {label}
    </button>
  )

  return (
    <section aria-label="Search and filter events" className="space-y-3">
      <div className="flex gap-2">
        <input
          type="search"
          className="field !py-3.5 text-base"
          placeholder="Search by event name"
          aria-label="Search by event name"
          value={filters.name}
          onChange={set('name')}
        />
        <button className="btn-ghost shrink-0" aria-expanded={open} onClick={() => setOpen(!open)}>
          Filters{advancedCount > 0 && <span className="rounded-full bg-ultra px-1.5 text-xs text-white">{advancedCount}</span>}
        </button>
      </div>

      <div className="flex flex-wrap gap-2">{chip('', 'All')}{CATEGORIES.map((c) => chip(c, c))}</div>

      {open && (
        <div className="grid gap-3 rounded-2xl bg-white p-4 ring-1 ring-ink/10 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-1">
            <label className="label" htmlFor="f-venue">Venue</label>
            <input id="f-venue" className="field" value={filters.venue} onChange={set('venue')} placeholder="Any venue" />
          </div>
          <div>
            <label className="label" htmlFor="f-from">From date</label>
            <input id="f-from" type="date" className="field" value={filters.date_from} onChange={set('date_from')} />
          </div>
          <div>
            <label className="label" htmlFor="f-to">To date</label>
            <input id="f-to" type="date" className="field" value={filters.date_to} onChange={set('date_to')} />
          </div>
          <div>
            <label className="label" htmlFor="f-min">Min price</label>
            <input id="f-min" type="number" min="0" className="field" value={filters.min_price} onChange={set('min_price')} placeholder="0" />
          </div>
          <div>
            <label className="label" htmlFor="f-max">Max price</label>
            <input id="f-max" type="number" min="0" className="field" value={filters.max_price} onChange={set('max_price')} placeholder="Any" />
          </div>
          <button className="btn-ghost sm:col-span-2 lg:col-span-5 lg:justify-self-start" onClick={() => onChange(EMPTY_FILTERS)}>Clear all filters</button>
        </div>
      )}
    </section>
  )
}
