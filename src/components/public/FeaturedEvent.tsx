/**
 * FeaturedEvent — the nearest upcoming event, large: card image (3:2) with a
 * ticket stub underneath on phones, side by side on desktop. It is the first
 * image on the Home page, so it loads with high priority.
 */
import { Link } from 'react-router-dom'
import DateBlock from './DateBlock'
import EventImage from './EventImage'
import { firstDate, formatDateRange, formatRupiah, minPrice, sortedDates, cityCount } from '../../lib/events'
import { site } from '../../content/site'
import type { EventWithDetails } from '../../types'

export default function FeaturedEvent({ event }: { event: EventWithDetails }) {
  const dates = sortedDates(event)
  const price = minPrice(event.event_routes)
  const cities = cityCount(event)
  const extra = dates.length > 1 ? site.home.extraDays(dates.length - 1) : undefined

  return (
    <Link
      to={`/events/${event.slug}`}
      className="group grid overflow-hidden rounded-[20px] border border-line bg-white transition-colors hover:border-primary md:grid-cols-2"
    >
      <div className="relative">
        <EventImage
          path={event.thumbnail_url || event.poster_url}
          alt={event.title}
          ratio="3 / 2"
          sizes="(min-width: 1152px) 560px, (min-width: 768px) 50vw, 100vw"
          priority
        />
      </div>
      <div className="flex border-t-2 border-dashed border-line md:border-l-2 md:border-t-0">
        <DateBlock date={firstDate(event)} extra={extra} strong className="md:hidden" />
        <div className="flex min-w-0 flex-1 flex-col gap-2 px-4 py-4 md:gap-3 md:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-alert-bg px-2 py-1 text-[11px] font-bold uppercase tracking-wide text-accent-deep">
              {site.home.nearestBadge}
            </span>
            {cities > 0 && (
              <span className="hidden rounded-md bg-tint px-2 py-1 text-[11px] font-bold uppercase tracking-wide text-primary md:inline">
                {site.home.citiesChip(cities)}
              </span>
            )}
          </div>
          <h3 className="text-lg font-extrabold leading-tight text-ink md:text-3xl md:text-primary">{event.title}</h3>
          <p className="text-sm text-muted md:text-base">
            {formatDateRange(event)}
            {event.event_location && <> · {event.event_location}</>}
          </p>
          {price !== undefined && (
            <p className="text-sm font-semibold text-ink md:text-base">{site.home.priceFrom(formatRupiah(price))}</p>
          )}
          <span className="mt-auto hidden h-13 items-center justify-center rounded-full bg-accent-dark px-6 py-3.5 font-bold text-white md:flex">
            {site.home.nearestCta}
          </span>
        </div>
      </div>
    </Link>
  )
}
