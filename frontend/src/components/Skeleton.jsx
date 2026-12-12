export function TicketSkeleton() {
  return (
    <div className="flex animate-pulse rounded-2xl bg-white shadow-ticket" aria-hidden>
      <div className="flex-1 space-y-3 p-5">
        <div className="h-20 rounded-xl bg-ink/10" />
        <div className="h-5 w-2/3 rounded bg-ink/10" />
        <div className="h-4 w-1/2 rounded bg-ink/10" />
        <div className="h-9 w-full rounded-xl bg-ink/10" />
      </div>
      <div className="w-28 rounded-r-2xl bg-ink/10" />
    </div>
  )
}
