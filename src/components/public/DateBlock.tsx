/**
 * DateBlock — the ticket-stub date: short month over a large day number.
 * "strong" is navy with white text (featured event); default is a light tint.
 */
import { dayOfMonth, monthShort } from '../../lib/events'

interface DateBlockProps {
  date?: string
  extra?: string
  strong?: boolean
  className?: string
}

export default function DateBlock({ date, extra, strong, className = '' }: DateBlockProps) {
  return (
    <div
      className={`flex w-[76px] shrink-0 flex-col items-center justify-center py-3 text-center ${
        strong ? 'bg-primary text-white' : 'bg-tint text-primary'
      } ${className}`}
      aria-hidden="true"
    >
      {date ? (
        <>
          <span className="text-xs font-bold">{monthShort(date)}</span>
          <span className="text-2xl font-extrabold leading-none">{dayOfMonth(date)}</span>
          {extra && <span className="mt-1 text-[11px] font-semibold">{extra}</span>}
        </>
      ) : (
        <span className="text-xs font-bold">TBA</span>
      )}
    </div>
  )
}
