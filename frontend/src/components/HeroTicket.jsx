/** Big decorative ticket used on the hero and the auth screen. */
export default function HeroTicket({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 360 170" fill="none" aria-hidden>
      <path
        d="M16 0h328a16 16 0 0 1 16 16v44a16 16 0 0 0 0 32v62a16 16 0 0 1-16 16H16A16 16 0 0 1 0 154v-62a16 16 0 0 0 0-32V16A16 16 0 0 1 16 0z"
        fill="#2D3BE8"
      />
      <path d="M250 8v154" stroke="#fff" strokeOpacity=".5" strokeWidth="2" strokeDasharray="6 7" />
      <path d="M250 0h94a16 16 0 0 1 16 16v44a16 16 0 0 0 0 32v62a16 16 0 0 1-16 16h-94z" fill="#FFD23F" />
      <text x="28" y="78" fill="#fff" fontFamily="Bricolage Grotesque, system-ui, sans-serif" fontWeight="800" fontSize="44">Admit</text>
      <text x="28" y="126" fill="#fff" fontFamily="Bricolage Grotesque, system-ui, sans-serif" fontWeight="800" fontSize="44">One</text>
      <text x="305" y="104" textAnchor="middle" fill="#12141F" fontFamily="Bricolage Grotesque, system-ui, sans-serif" fontWeight="800" fontSize="84">1</text>
    </svg>
  )
}
