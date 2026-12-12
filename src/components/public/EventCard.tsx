/**
 * EventCard — one upcoming event as a card: the 3:2 card image on top,
 * a ticket stub below with the date block, artist, dates and starting price.
 * Used in the Home schedule and on /events.
 */
import { Link } from 'react-router-dom'
import DateBlock from './DateBlock'
import EventImage from './EventImage'
import { firstDate, formatDateRange, formatRupiah, minPrice, displayName, registrationState, cityCount } from '../../lib/events'
import { site } from '../../content/site'
import type { EventWithDetails } from '../../types'

export default function EventCard({ event }: { event: EventWithDetails }) {
  const price = minPrice(event.event_routes)
  const cities = cityCount(event)
  return (
    <Link
      to={`/events/${event.slug}`}
      className="group flex min-w-0 flex-col overflow-hidden rounded-[18px] border border-line bg-white transition-colors hover:border-primary"
    >
      <div className="relative">
        <EventImage
          path={event.thumbnail_url || event.poster_url}
          alt={event.title}
          ratio="3 / 2"
          sizes="(min-width: 1152px) 360px, (min-width: 640px) 50vw, 100vw"
        />
      </div>
      <div className="flex flex-1 border-t-2 border-dashed border-line">
        <DateBlock date={firstDate(event)} />
        <div className="min-w-0 flex-1 px-4 py-3">
          <h3 className="truncate text-base font-extrabold text-ink group-hover:text-primary">{displayName(event)}</h3>
          <p className="text-sm text-muted">{formatDateRange(event)}</p>
          {registrationState(event) === 'full' ? (
            <p className="text-sm font-bold text-accent-deep">{site.detail.full}</p>
          ) : (
            price !== undefined && (
              <p className="text-sm font-semibold text-ink">
                {site.home.priceFrom(formatRupiah(price))}
                {cities > 0 && <span className="font-normal text-muted"> · {site.home.cities(cities)}</span>}
              </p>
            )
          )}
        </div>
      </div>
    </Link>
  )
}
