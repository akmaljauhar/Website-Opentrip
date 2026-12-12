/**
 * EventTicket — one upcoming event as a compact ticket row:
 * date stub on the left, artist and date range or starting price on the right.
 * Used in the Home schedule and on /events.
 */
import { Link } from 'react-router-dom'
import DateBlock from './DateBlock'
import { firstDate, formatDateRange, formatRupiah, minPrice, shortTitle } from '../../lib/events'
import type { EventWithDetails } from '../../types'

export default function EventTicket({ event }: { event: EventWithDetails }) {
  const price = minPrice(event.event_routes)
  const when = formatDateRange(event)
  return (
    <Link
      to={`/events/${event.slug}`}
      className="group flex min-w-0 overflow-hidden rounded-2xl border border-line bg-white transition-colors hover:border-primary"
    >
      <DateBlock date={firstDate(event)} />
      <div className="min-w-0 flex-1 border-l-2 border-dashed border-line px-4 py-3">
        <h3 className="truncate text-base font-extrabold text-ink group-hover:text-primary">{shortTitle(event.title)}</h3>
        <p className="text-sm text-muted">
          {when}
          {price !== undefined && <> · mulai {formatRupiah(price)}</>}
        </p>
      </div>
    </Link>
  )
}
