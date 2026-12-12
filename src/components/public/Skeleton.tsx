/**
 * Skeleton — grey placeholder blocks shown while event data loads,
 * sized like the real content so nothing jumps when it arrives.
 */
export function CardSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 md:gap-5" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="aspect-[4/3] animate-pulse rounded-[18px] bg-tint" />
      ))}
    </div>
  )
}

export function BlockSkeleton({ ratio = '3 / 2' }: { ratio?: string }) {
  return <div className="w-full animate-pulse rounded-[20px] bg-tint" style={{ aspectRatio: ratio }} aria-hidden="true" />
}
