/**
 * PastEventTile — a finished trip: square picture (first documentation photo,
 * else the card image) with artist and month underneath.
 */
import { Link } from 'react-router-dom'
import EventImage from './EventImage'
import { formatMonthYear, lastDate, shortTitle } from '../../lib/events'
import type { EventWithDetails } from '../../types'

export default function PastEventTile({ event, priority }: { event: EventWithDetails; priority?: boolean }) {
  const docs = [...(event.event_documentation ?? [])].sort((a, b) => a.display_order - b.display_order)
  const picture = docs[0]?.image_url || event.thumbnail_url || event.poster_url
  const when = lastDate(event)
  return (
    <Link to={`/past-events/${event.slug}`} className="group flex flex-col gap-2">
      <EventImage
        path={picture}
        alt={event.title}
        ratio="1 / 1"
        sizes="(min-width: 1152px) 270px, (min-width: 768px) 25vw, 50vw"
        className="rounded-xl"
        priority={priority}
      />
      <p className="text-sm font-bold text-ink group-hover:text-primary md:text-base">
        {shortTitle(event.title)}
        {when && <span className="font-medium text-muted"> · {formatMonthYear(when)}</span>}
      </p>
    </Link>
  )
}
