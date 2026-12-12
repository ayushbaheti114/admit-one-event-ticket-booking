/** Decorative barcode, deterministic from a seed so a booking always shows the same one. */
export function barWidths(seed, count = 42) {
  let s = (Number(seed) * 9301 + 49297) % 233280
  return Array.from({ length: count }, () => {
    s = (s * 9301 + 49297) % 233280
    return 1 + Math.floor((s / 233280) * 3)
  })
}

export default function Barcode({ seed, className = '' }) {
  const bars = barWidths(seed)
  let x = 0
  const rects = bars.map((w, i) => {
    const rect = i % 2 === 0 ? <rect key={i} x={x} y="0" width={w} height="40" /> : null
    x += w + 1
    return rect
  })
  return (
    <svg aria-hidden className={className} viewBox={`0 0 ${x} 40`} preserveAspectRatio="none" fill="currentColor" data-testid="barcode">
      {rects}
    </svg>
  )
}
