/** The mark is a ticket with a notch on each side. */
export default function Logo({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2 font-display text-xl font-extrabold ${className}`}>
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#2D3BE8" />
        <path d="M6 12a2 2 0 0 0 0 8v2h20v-2a2 2 0 0 1 0-8v-2H6z" fill="#FFD23F" />
        <path d="M17 12v8" stroke="#2D3BE8" strokeWidth="1.5" strokeDasharray="2 2" />
      </svg>
      Admit One
    </span>
  )
}
