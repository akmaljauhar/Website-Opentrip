/**
 * Home — headline, the nearest trip as a featured ticket, the next trips
 * as ticket rows, how to join, and a few past trips.
 * Upcoming/past is decided by event dates (lib/events.ts).
 */
import { Link } from 'react-router-dom'
import { usePublicEvents } from '../../hooks/usePublicEvents'
import FeaturedEvent from '../../components/public/FeaturedEvent'
import EventCard from '../../components/public/EventCard'
import PastEventTile from '../../components/public/PastEventTile'
import HowToJoin from '../../components/public/HowToJoin'
import { BlockSkeleton, CardSkeleton } from '../../components/public/Skeleton'
import { MapPin, CalendarDays, Tag } from 'lucide-react'
import { site } from '../../content/site'
import { formatRupiah, minPrice } from '../../lib/events'
import { usePageMeta } from '../../hooks/usePageMeta'

const NEXT_COUNT = 3
const PAST_COUNT = 4

export default function Home() {
  const { upcoming, past, loading } = usePublicEvents()
  usePageMeta()
  const [nearest, ...rest] = upcoming
  const next = rest.slice(0, NEXT_COUNT)
  const allRoutes = upcoming.flatMap((e) => e.event_routes ?? [])
  const cityTotal = new Set(allRoutes.map((r) => r.city.trim().toLowerCase()).filter(Boolean)).size
  const lowest = minPrice(allRoutes)
  const facts = [
    cityTotal > 0 && { icon: MapPin, text: site.home.citiesChip(cityTotal) },
    upcoming.length > 0 && { icon: CalendarDays, text: site.home.tripsChip(upcoming.length) },
    lowest !== undefined && { icon: Tag, text: site.home.priceChip(formatRupiah(lowest)) },
  ].filter(Boolean) as { icon: typeof MapPin; text: string }[]

  return (
    <div className="mx-auto max-w-6xl px-5 md:px-8">
      <section className="pb-2 pt-8 md:pt-[52px]">
        <h1 className="text-[clamp(22px,6.3vw,30px)] font-extrabold leading-[1.15] text-primary md:text-[52px] md:leading-[1.1]">
          <span className="block whitespace-nowrap">{site.home.titleLead}</span>
          <span className="block text-accent-dark">{site.home.titleAccent}</span>
        </h1>
        <p className="sr-only">{site.home.intro}</p>
        <ul className="mt-4 flex min-h-8 flex-wrap gap-1.5 md:gap-2" aria-label={site.home.factsLabel}>
          {facts.map(({ icon: Icon, text }) => (
            <li key={text} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-[13px] font-semibold text-ink md:px-3.5 md:text-sm">
              <Icon size={14} className="text-primary" aria-hidden="true" />
              {text}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="upcoming" className="py-5 md:py-8">
        <h2 id="upcoming" className="sr-only">
          {site.home.upcomingHeading}
        </h2>
        {loading ? (
          <div className="flex flex-col gap-5">
            <BlockSkeleton ratio="16 / 7" />
            <CardSkeleton count={NEXT_COUNT} />
          </div>
        ) : !nearest ? (
          <p className="rounded-2xl border border-line bg-white p-6 text-muted">{site.home.noUpcoming}</p>
        ) : (
          <div className="flex flex-col gap-5 md:gap-6">
            <FeaturedEvent event={nearest} />
            {next.length > 0 && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 md:gap-5">
                {next.map((e) => (
                  <EventCard key={e.id} event={e} />
                ))}
              </div>
            )}
            {upcoming.length > 1 + NEXT_COUNT && (
              <Link
                to="/events"
                className="mt-2 flex h-12 items-center justify-center self-center rounded-2xl border-[1.5px] border-primary px-8 font-bold text-primary hover:bg-tint md:mt-3"
              >
                {site.home.allUpcoming}
              </Link>
            )}
          </div>
        )}
      </section>

      <div className="py-4 md:py-6">
        <HowToJoin />
      </div>

      {past.length > 0 && (
        <section aria-labelledby="past" className="pb-8 pt-6 md:pb-14 md:pt-8">
          <div className="mb-4 flex items-end justify-between gap-4 md:mb-5">
            <h2 id="past" className="text-[22px] font-extrabold text-primary md:text-[28px]">
              {site.home.pastHeading}
            </h2>
            <Link to="/past-events" className="inline-flex min-h-11 items-center font-bold text-primary">
              {site.home.allPast}
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
            {past.slice(0, PAST_COUNT).map((e) => (
              <PastEventTile key={e.id} event={e} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
