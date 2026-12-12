/**
 * Skeleton — grey placeholder blocks shown while event data loads,
 * sized like the real content so nothing jumps when it arrives.
 */
export function TicketSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="flex flex-col gap-3" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="h-[72px] animate-pulse rounded-2xl bg-tint" />
      ))}
    </div>
  )
}

export function BlockSkeleton({ ratio = '3 / 2' }: { ratio?: string }) {
  return <div className="w-full animate-pulse rounded-[20px] bg-tint" style={{ aspectRatio: ratio }} aria-hidden="true" />
}
