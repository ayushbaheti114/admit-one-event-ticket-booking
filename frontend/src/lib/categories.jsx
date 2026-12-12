/** Per-category colour + icon. Gives every event a distinct "poster" without needing image files. */
export const CATEGORY_THEME = {
  concert: { from: '#6D28D9', to: '#2D3BE8' },
  conference: { from: '#0369A1', to: '#2D3BE8' },
  sports: { from: '#047857', to: '#0E9F77' },
  theatre: { from: '#9F1239', to: '#E11D48' },
  comedy: { from: '#C2410C', to: '#F59E0B' },
  festival: { from: '#BE185D', to: '#F472B6' },
  workshop: { from: '#0F766E', to: '#14B8A6' },
  other: { from: '#334155', to: '#64748B' },
}

const ICONS = {
  concert: <><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></>,
  conference: <><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></>,
  sports: <><circle cx="12" cy="12" r="9" /><path d="M12 3v18M3 12h18M5.6 5.6c3 3 3 9.8 0 12.8M18.4 5.6c-3 3-3 9.8 0 12.8" /></>,
  theatre: <><path d="M4 4h10v8a5 5 0 0 1-10 0z" /><path d="M8 9h.01M11 9h.01M7 13c1.5 1.5 3.5 1.5 5 0" /><path d="M14 8h6v7a5 5 0 0 1-8 4" /></>,
  comedy: <><circle cx="12" cy="12" r="9" /><path d="M8 14c1.2 2.2 6.8 2.2 8 0M9 9h.01M15 9h.01" /></>,
  festival: <path d="M12 3l2.4 6.1L21 10l-5 4.2L17.5 21 12 17.5 6.5 21 8 14.2 3 10l6.6-.9z" />,
  workshop: <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z" />,
  other: <path d="M3 9a2 2 0 0 0 0 6v3h18v-3a2 2 0 0 1 0-6V6H3z" />,
}

export const themeOf = (category) => CATEGORY_THEME[category] ?? CATEGORY_THEME.other

/** Gradient banner with a soft dot pattern and a big outline icon. */
export function CategoryArt({ category, className = '' }) {
  const t = themeOf(category)
  return (
    <div
      aria-hidden
      className={`relative overflow-hidden ${className}`}
      style={{ background: `linear-gradient(120deg, ${t.from}, ${t.to})` }}
    >
      <svg className="absolute inset-0 h-full w-full opacity-20" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id={`dots-${category}`} width="14" height="14" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.5" fill="#fff" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#dots-${category})`} />
      </svg>
      <svg className="absolute -right-3 -top-3 h-28 w-28 rotate-12 text-white/25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
        {ICONS[category] ?? ICONS.other}
      </svg>
    </div>
  )
}

export function CategoryIcon({ category, className = 'h-4 w-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {ICONS[category] ?? ICONS.other}
    </svg>
  )
}
